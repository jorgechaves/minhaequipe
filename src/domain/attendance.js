import { isInsideRadius } from "./geo.js";

export function hasActiveAccess(profile, now = new Date()) {
  if (!profile || profile.status !== "active") return false;
  if (!profile.access_expires_at) return true;
  return new Date(profile.access_expires_at).getTime() >= now.getTime();
}

export function buildPhotoPath({ campaignId, profileId, attendanceId, eventType, extension = "jpg" }) {
  return `${campaignId}/${profileId}/${attendanceId}/${eventType}.${extension}`;
}

export function validateAttendanceAction({
  profile,
  location,
  position,
  radiusMeters,
  openAttendance,
  eventType,
  hasSelfie,
  online = true
}) {
  if (!online) return { ok: false, reason: "Sem internet. O registro nao sera enfileirado offline." };
  if (!hasActiveAccess(profile)) return { ok: false, reason: "Acesso expirado ou bloqueado." };
  if (!location) return { ok: false, reason: "Selecione um local vinculado a sua equipe." };
  if (!position) return { ok: false, reason: "Localizacao obrigatoria." };
  if (!hasSelfie) return { ok: false, reason: "Selfie obrigatoria." };

  if (eventType === "checkin" && openAttendance) {
    return { ok: false, reason: "Existe um check-in aberto. Faca checkout antes de iniciar outro." };
  }

  if (eventType === "checkout" && !openAttendance) {
    return { ok: false, reason: "Nao existe check-in aberto para checkout." };
  }

  const radius = isInsideRadius(position, location, radiusMeters);
  if (!radius.allowed) {
    return { ok: false, reason: `Fora do raio permitido. Distancia aproximada: ${radius.distance}m.`, distance: radius.distance };
  }

  return { ok: true, distance: radius.distance };
}
