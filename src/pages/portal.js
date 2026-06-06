import { renderMap } from "../components/map.js";
import { badge, button, escapeHtml, field, html, renderTable, selectField, statCard, toast } from "../components/ui.js";
import { formatCpf, isValidCpf } from "../domain/cpf.js";
import { canManageCampaign, canViewCpf, canViewSelfie, Roles, sanitizeProfileForRole } from "../domain/permissions.js";
import { authService, dataService } from "../services/supabaseClient.js";

let refreshTimer;

function accessData(data, user) {
  if (user.role === Roles.ADMIN || user.role === Roles.OBSERVER) return data;
  const teamIds = user.team_ids || [];
  return {
    ...data,
    teams: data.teams.filter((team) => teamIds.includes(team.id)),
    locations: data.locations.filter((location) => location.team_ids?.some((teamId) => teamIds.includes(teamId))),
    profiles: data.profiles.filter((profile) => profile.id === user.id || profile.team_ids?.some((teamId) => teamIds.includes(teamId))),
    attendance: data.attendance.filter((record) => teamIds.includes(record.team_id))
  };
}

function countsByLocation(attendance) {
  return attendance
    .filter((record) => !record.checked_out_at)
    .reduce((counts, record) => ({ ...counts, [record.location_id]: (counts[record.location_id] || 0) + 1 }), {});
}

function optionList(items, label = "name") {
  return items.map((item) => ({ value: item.id, label: item[label] }));
}

function attendanceRows(data, user) {
  return data.attendance.map((record) => {
    const profile = sanitizeProfileForRole(data.profiles.find((item) => item.id === record.profile_id) || {}, user.role);
    const location = data.locations.find((item) => item.id === record.location_id) || {};
    const status = record.checked_out_at ? badge("fechado", "neutral") : badge("presente", "success");
    return `<tr data-team-id="${record.team_id}" data-status="${record.checked_out_at ? "closed" : "open"}">
      <td>${escapeHtml(profile.full_name)}</td>
      <td>${canViewCpf(user.role) ? escapeHtml(formatCpf(profile.cpf)) : "restrito"}</td>
      <td>${escapeHtml(location.name)}</td>
      <td>${new Date(record.checked_in_at).toLocaleString("pt-BR")}</td>
      <td>${status}</td>
      <td>${canViewSelfie(user, record) ? button("Detalhes", { id: `detail-${record.id}`, variant: "ghost" }) : "sem foto"}</td>
    </tr>`;
  }).join("");
}

function managementForms(data, user) {
  if (!canManageCampaign(user.role)) {
    return html`<section class="panel"><h2>Cadastros</h2><p class="muted">Seu perfil permite consulta operacional, sem edicao de campanha ou locais.</p></section>`;
  }

  return html`
    <section class="panel management-grid">
      <form id="campaign-form" class="stack">
        <h2>Campanha</h2>
        ${field({ label: "Nome", name: "name", required: true })}
        ${field({ label: "Raio padrao (m)", name: "default_radius_meters", type: "number", value: "200", required: true })}
        ${button("Salvar campanha", { type: "submit" })}
      </form>
      <form id="team-form" class="stack">
        <h2>Equipe</h2>
        ${field({ label: "Nome", name: "name", required: true })}
        ${selectField({ label: "Campanha", name: "campaign_id", options: optionList(data.campaigns) })}
        ${button("Salvar equipe", { type: "submit" })}
      </form>
      <form id="profile-form" class="stack">
        <h2>Pessoa</h2>
        ${field({ label: "Nome completo", name: "full_name", required: true })}
        ${field({ label: "E-mail", name: "email", type: "email", required: true })}
        ${field({ label: "CPF", name: "cpf", required: true, placeholder: "000.000.000-00" })}
        ${selectField({ label: "Perfil", name: "role", options: [
          { value: Roles.COLLABORATOR, label: "Colaborador" },
          { value: Roles.COORDINATOR, label: "Coordenador" },
          { value: Roles.OBSERVER, label: "Observador" },
          { value: Roles.ADMIN, label: "Administrador" }
        ] })}
        ${selectField({ label: "Campanha", name: "campaign_id", options: optionList(data.campaigns) })}
        ${selectField({ label: "Equipe", name: "team_id", options: optionList(data.teams) })}
        ${button("Salvar pessoa", { type: "submit" })}
      </form>
      <form id="location-form" class="stack">
        <h2>Local</h2>
        ${field({ label: "Nome", name: "name", required: true })}
        ${field({ label: "Endereco", name: "address", required: true })}
        ${field({ label: "Latitude", name: "latitude", type: "number", required: true, step: "any" })}
        ${field({ label: "Longitude", name: "longitude", type: "number", required: true, step: "any" })}
        ${selectField({ label: "Campanha", name: "campaign_id", options: optionList(data.campaigns) })}
        ${selectField({ label: "Equipe", name: "team_id", options: optionList(data.teams) })}
        ${button("Salvar local", { type: "submit" })}
      </form>
    </section>
  `;
}

async function bindManagementForms(app) {
  const campaignForm = app.querySelector("#campaign-form");
  campaignForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    await dataService.createCampaign({ ...form, default_radius_meters: Number(form.default_radius_meters) });
    toast("Campanha criada.", "success");
    setTimeout(() => globalThis.location.reload(), 500);
  });

  const teamForm = app.querySelector("#team-form");
  teamForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    await dataService.createTeam(Object.fromEntries(new FormData(event.currentTarget)));
    toast("Equipe criada.", "success");
    setTimeout(() => globalThis.location.reload(), 500);
  });

  const profileForm = app.querySelector("#profile-form");
  profileForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (!isValidCpf(form.cpf)) {
      toast("CPF invalido.", "error");
      return;
    }
    await dataService.createProfile({ ...form, status: "invited", access_expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() });
    toast("Pessoa cadastrada. Reenvie o convite pelo Supabase quando configurado.", "success");
    setTimeout(() => globalThis.location.reload(), 500);
  });

  const locationForm = app.querySelector("#location-form");
  locationForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    await dataService.createLocation({ ...form, team_ids: [form.team_id] });
    toast("Local criado.", "success");
    setTimeout(() => globalThis.location.reload(), 500);
  });
}

function bindFilters(app) {
  const teamFilter = app.querySelector("#team-filter");
  const statusFilter = app.querySelector("#status-filter");
  const apply = () => {
    app.querySelectorAll("tbody tr[data-team-id]").forEach((row) => {
      const teamOk = !teamFilter.value || row.dataset.teamId === teamFilter.value;
      const statusOk = !statusFilter.value || row.dataset.status === statusFilter.value;
      row.hidden = !(teamOk && statusOk);
    });
  };
  teamFilter?.addEventListener("change", apply);
  statusFilter?.addEventListener("change", apply);
}

function bindAttendanceDetails(app, data, user) {
  data.attendance.forEach((record) => {
    app.querySelector(`#detail-${record.id}`)?.addEventListener("click", async () => {
      const profile = sanitizeProfileForRole(data.profiles.find((item) => item.id === record.profile_id) || {}, user.role);
      const location = data.locations.find((item) => item.id === record.location_id) || {};
      const selfieUrl = canViewSelfie(user, record) && record.checkin_photo_path
        ? await dataService.signSelfieUrl(record.checkin_photo_path)
        : "";
      app.querySelector("#attendance-detail").innerHTML = html`
        <h2>Detalhe da presenca</h2>
        <h3>${escapeHtml(profile.full_name)}</h3>
        <p>${escapeHtml(location.name)} - ${escapeHtml(location.address)}</p>
        <dl class="detail-list">
          <div><dt>Check-in</dt><dd>${new Date(record.checked_in_at).toLocaleString("pt-BR")}</dd></div>
          <div><dt>Distancia entrada</dt><dd>${record.checkin_distance_meters ?? "-"}m</dd></div>
          <div><dt>Checkout</dt><dd>${record.checked_out_at ? new Date(record.checked_out_at).toLocaleString("pt-BR") : "aberto"}</dd></div>
        </dl>
        ${selfieUrl ? `<img class="selfie-preview" src="${selfieUrl}" alt="Selfie de check-in" />` : "<p class=\"muted\">Foto privada ou indisponivel no modo demonstracao.</p>"}
      `;
    });
  });
}

function bindInviteActions(app, data, user) {
  data.profiles.forEach((profile) => {
    app.querySelector(`#invite-${profile.id}`)?.addEventListener("click", async () => {
      if (user.role === Roles.COORDINATOR && profile.role !== Roles.COLLABORATOR) {
        toast("Coordenador so reenvia convite para colaboradores.", "error");
        return;
      }
      await authService.resendInvite(profile.email, profile.campaign_id);
      toast("Convite reenviado quando o e-mail estiver elegivel.", "success");
    });
  });
}

function invitationsPanel(data, user) {
  const rows = data.profiles.map((profile) => `<tr>
    <td>${escapeHtml(profile.full_name)}</td>
    <td>${escapeHtml(profile.email)}</td>
    <td>${escapeHtml(profile.role)}</td>
    <td>${escapeHtml(profile.status)}</td>
    <td>${button("Reenviar convite", { id: `invite-${profile.id}`, variant: "ghost" })}</td>
  </tr>`).join("");
  return html`
    <section class="panel">
      <div class="panel-header"><h2>Pessoas e convites</h2><span class="muted">${escapeHtml(user.role)}</span></div>
      ${renderTable(["Nome", "E-mail", "Perfil", "Status", "Convite"], [rows])}
    </section>
  `;
}

async function renderMapPanel(app, data, user) {
  const mapContainer = app.querySelector("#map");
  const detail = app.querySelector("#marker-detail");
  const counts = countsByLocation(data.attendance);
  await renderMap(mapContainer, data.locations, counts, (locationId) => {
    const location = data.locations.find((item) => item.id === locationId);
    const present = data.attendance.filter((item) => item.location_id === locationId && !item.checked_out_at);
    detail.innerHTML = html`
      <h3>${escapeHtml(location.name)}</h3>
      <p>${escapeHtml(location.address)}</p>
      <strong>${present.length} presentes</strong>
      <ul class="presence-list">
        ${present.map((record) => {
          const profile = sanitizeProfileForRole(data.profiles.find((item) => item.id === record.profile_id) || {}, user.role);
          return `<li>${escapeHtml(profile.full_name)} <span>${new Date(record.checked_in_at).toLocaleTimeString("pt-BR")}</span></li>`;
        }).join("")}
      </ul>
    `;
  });
}

export async function renderPortal(app, rawData) {
  clearInterval(refreshTimer);
  const user = rawData.currentUser;
  const data = accessData(rawData, user);
  const dashboard = await dataService.getDashboard();

  app.innerHTML = html`
    <main class="portal-shell">
      <header class="topbar">
        <div>
          <p class="eyebrow">Portal</p>
          <h1>Operacao em campo</h1>
        </div>
        <nav><a href="#/app">App colaborador</a><a href="#/login">Sair</a></nav>
      </header>
      <section class="stats-grid">
        ${statCard("Presentes agora", dashboard.presentNow, "success")}
        ${statCard("Check-ins hoje", dashboard.checkinsToday)}
        ${statCard("Checkouts hoje", dashboard.checkoutsToday)}
        ${statCard("Bloqueios", dashboard.invalidAttempts, "warning")}
      </section>
      <section class="portal-grid">
        <article class="panel map-panel">
          <div class="panel-header">
            <h2>Mapa de locais</h2>
            <span class="muted">Atualiza a cada 30s</span>
          </div>
          <div id="map" class="map"></div>
        </article>
        <aside id="marker-detail" class="panel marker-detail">
          <h3>Selecione um ponto</h3>
          <p class="muted">Veja colaboradores presentes, local e horario de check-in.</p>
        </aside>
      </section>
      <section class="panel">
        <div class="panel-header">
          <h2>Presencas</h2>
          <div class="filters">
            <select id="team-filter"><option value="">Todas as equipes</option>${data.teams.map((team) => `<option value="${team.id}">${team.name}</option>`).join("")}</select>
            <select id="status-filter"><option value="">Todos status</option><option value="open">Presentes</option><option value="closed">Fechados</option></select>
          </div>
        </div>
        ${renderTable(["Nome", "CPF", "Local", "Check-in", "Status", "Acao"], [attendanceRows(data, user)])}
      </section>
      <section id="attendance-detail" class="panel">
        <h2>Detalhe da presenca</h2>
        <p class="muted">Abra um registro para ver validacao de localizacao e foto autorizada.</p>
      </section>
      ${invitationsPanel(data, user)}
      ${managementForms(rawData, user)}
      <div id="toast" class="toast"></div>
    </main>
  `;

  await renderMapPanel(app, data, user);
  await bindManagementForms(app);
  bindFilters(app);
  bindAttendanceDetails(app, data, user);
  bindInviteActions(app, data, user);

  refreshTimer = setInterval(async () => {
    const latest = await dataService.getSessionContext();
    await renderMapPanel(app, accessData(latest, user), user);
  }, 30000);
}
