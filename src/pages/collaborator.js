import { bindCameraInput, selfieField } from "../components/camera.js";
import { button, html, toast } from "../components/ui.js";
import { getBrowserPosition } from "../domain/geo.js";
import { Roles } from "../domain/permissions.js";
import { validateAttendanceAction } from "../domain/attendance.js";
import { dataService } from "../services/supabaseClient.js";

function collaboratorContext(data) {
  const profile = data.profiles.find((item) => item.role === Roles.COLLABORATOR) || data.currentUser;
  const campaign = data.campaigns.find((item) => item.id === profile.campaign_id);
  const openAttendance = data.attendance.find((item) => item.profile_id === profile.id && !item.checked_out_at);
  const teamIds = profile.team_ids || [];
  const locations = data.locations.filter((location) => location.team_ids?.some((teamId) => teamIds.includes(teamId)));
  return { profile, campaign, openAttendance, locations, teams: data.teams };
}

export async function renderCollaboratorApp(app, data) {
  const context = collaboratorContext(data);
  const selectedLocation = context.openAttendance
    ? data.locations.find((location) => location.id === context.openAttendance.location_id)
    : context.locations[0];

  app.innerHTML = html`
    <main class="app-shell">
      <header class="topbar">
        <div>
          <p class="eyebrow">Colaborador</p>
          <h1>${context.profile.full_name}</h1>
        </div>
        <nav><a href="#/portal">Portal</a><a href="#/login">Sair</a></nav>
      </header>
      <section class="mobile-workflow">
        <article class="status-panel">
          <span class="status-dot ${context.openAttendance ? "on" : ""}"></span>
          <div>
            <strong>${context.openAttendance ? "Check-in aberto" : "Pronto para check-in"}</strong>
            <p>${context.openAttendance ? `Local: ${selectedLocation?.name || ""}` : "Escolha um local da sua equipe."}</p>
          </div>
        </article>

        <form id="attendance-form" class="workflow-card">
          <label class="field">
            <span>Local de atuacao</span>
            <select name="location_id" ${context.openAttendance ? "disabled" : ""}>
              ${context.locations.map((location) => `<option value="${location.id}" ${location.id === selectedLocation?.id ? "selected" : ""}>${location.name}</option>`).join("")}
            </select>
          </label>
          ${selfieField("selfie", context.openAttendance ? "Selfie de checkout" : "Selfie de check-in")}
          <div class="permission-grid">
            <div><span>Raio</span><strong>${context.campaign.default_radius_meters}m</strong></div>
            <div><span>Internet</span><strong id="online-state">${navigator.onLine ? "online" : "offline"}</strong></div>
            <div><span>GPS</span><strong id="gps-state">pendente</strong></div>
          </div>
          ${button(context.openAttendance ? "Fazer checkout" : "Fazer check-in", { type: "submit" })}
        </form>
      </section>
      <div id="toast" class="toast"></div>
    </main>
  `;

  bindCameraInput(app.querySelector("#selfie"), app.querySelector("#selfie-preview"));

  app.querySelector("#attendance-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = app.querySelector("#selfie").files?.[0];
    const locationId = context.openAttendance ? context.openAttendance.location_id : String(form.get("location_id"));
    const location = data.locations.find((item) => item.id === locationId);
    const teamId = location?.team_ids?.find((team) => context.profile.team_ids.includes(team));
    try {
      app.querySelector("#gps-state").textContent = "capturando";
      const position = await getBrowserPosition();
      app.querySelector("#gps-state").textContent = `${Math.round(position.accuracy || 0)}m`;
      const validation = validateAttendanceAction({
        profile: context.profile,
        location,
        position,
        radiusMeters: context.campaign.default_radius_meters,
        openAttendance: context.openAttendance,
        eventType: context.openAttendance ? "checkout" : "checkin",
        hasSelfie: Boolean(file),
        online: navigator.onLine
      });
      if (!validation.ok) {
        toast(validation.reason, "error");
        return;
      }
      if (context.openAttendance) {
        await dataService.checkOut({ attendanceId: context.openAttendance.id, position, distance: validation.distance, selfieFile: file });
        toast("Checkout registrado.", "success");
      } else {
        await dataService.checkIn({ profile: context.profile, location, teamId, position, distance: validation.distance, selfieFile: file });
        toast("Check-in registrado.", "success");
      }
      setTimeout(() => globalThis.location.reload(), 600);
    } catch (error) {
      toast(error.message, "error");
    }
  });
}
