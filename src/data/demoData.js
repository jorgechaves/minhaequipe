import { Roles } from "../domain/permissions.js";

export const demo = {
  currentUser: {
    id: "profile-admin",
    full_name: "Admin Campanha",
    email: "admin@campanha.local",
    role: Roles.ADMIN,
    status: "active",
    campaign_id: "campaign-1",
    team_ids: ["team-centro", "team-bairro"]
  },
  campaigns: [
    { id: "campaign-1", name: "Campanha Municipal", status: "active", default_radius_meters: 200 }
  ],
  teams: [
    { id: "team-centro", campaign_id: "campaign-1", name: "Equipe Centro" },
    { id: "team-bairro", campaign_id: "campaign-1", name: "Equipe Bairro" }
  ],
  profiles: [
    { id: "profile-admin", campaign_id: "campaign-1", full_name: "Admin Campanha", email: "admin@campanha.local", cpf: "52998224725", role: Roles.ADMIN, status: "active", team_ids: ["team-centro", "team-bairro"] },
    { id: "profile-coord", campaign_id: "campaign-1", full_name: "Coordenadora Centro", email: "coord@campanha.local", cpf: "39053344705", role: Roles.COORDINATOR, status: "active", team_ids: ["team-centro"] },
    { id: "profile-ana", campaign_id: "campaign-1", full_name: "Ana Souza", email: "ana@campanha.local", cpf: "11144477735", role: Roles.COLLABORATOR, status: "active", team_ids: ["team-centro"] },
    { id: "profile-joao", campaign_id: "campaign-1", full_name: "Joao Lima", email: "joao@campanha.local", cpf: "12345678909", role: Roles.COLLABORATOR, status: "active", team_ids: ["team-bairro"] },
    { id: "profile-observer", campaign_id: "campaign-1", full_name: "Observador", email: "obs@campanha.local", cpf: "98765432100", role: Roles.OBSERVER, status: "active", team_ids: [] }
  ],
  locations: [
    { id: "loc-praca", campaign_id: "campaign-1", name: "Praca Central", address: "Praca Central", latitude: -23.55052, longitude: -46.633308, team_ids: ["team-centro"] },
    { id: "loc-terminal", campaign_id: "campaign-1", name: "Terminal Bairro", address: "Terminal Bairro", latitude: -23.5629, longitude: -46.6544, team_ids: ["team-bairro"] }
  ],
  attendance: [
    {
      id: "att-1",
      campaign_id: "campaign-1",
      team_id: "team-centro",
      location_id: "loc-praca",
      profile_id: "profile-ana",
      checked_in_at: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      checked_out_at: null,
      checkin_distance_meters: 42,
      checkin_accuracy_meters: 18,
      checkin_photo_path: "campaign-1/profile-ana/att-1/checkin.jpg"
    }
  ],
  invalidAttempts: 0
};
