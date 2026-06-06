export const Roles = Object.freeze({
  ADMIN: "administrator",
  COORDINATOR: "coordinator",
  OBSERVER: "observer",
  COLLABORATOR: "collaborator"
});

export function isPortalRole(role) {
  return [Roles.ADMIN, Roles.COORDINATOR, Roles.OBSERVER].includes(role);
}

export function canManageCampaign(role) {
  return role === Roles.ADMIN;
}

export function canResendInvite(actor, targetProfile, teamIds = []) {
  if (actor.role === Roles.ADMIN) return true;
  if (actor.role !== Roles.COORDINATOR || targetProfile.role !== Roles.COLLABORATOR) return false;
  return targetProfile.team_ids?.some((teamId) => teamIds.includes(teamId)) || false;
}

export function canViewCpf(role) {
  return role === Roles.ADMIN || role === Roles.COORDINATOR;
}

export function canViewSelfie(actor, attendance) {
  if (actor.role === Roles.ADMIN) return true;
  if (actor.role === Roles.COORDINATOR) return actor.team_ids?.includes(attendance.team_id) || false;
  return actor.id === attendance.profile_id;
}

export function sanitizeProfileForRole(profile, viewerRole) {
  if (canViewCpf(viewerRole)) return profile;
  const { cpf, ...safeProfile } = profile;
  return safeProfile;
}
