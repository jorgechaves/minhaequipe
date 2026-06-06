import { getConfig, isConfigured } from "../config.js";
import { demo } from "../data/demoData.js";
import { buildPhotoPath } from "../domain/attendance.js";
import { formatCpf } from "../domain/cpf.js";

const STORAGE_KEY = "minhaequipe.demo";
const SESSION_KEY = "minhaequipe.session";

function loadDemo() {
  const stored = globalThis.localStorage?.getItem(STORAGE_KEY);
  if (!stored) return structuredClone(demo);
  return JSON.parse(stored);
}

function saveDemo(data) {
  globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getStoredSession() {
  const stored = globalThis.localStorage?.getItem(SESSION_KEY);
  return stored ? JSON.parse(stored) : null;
}

function decodeJwt(token) {
  const payload = token?.split(".")[1];
  if (!payload) return null;
  return JSON.parse(atob(payload.replaceAll("-", "+").replaceAll("_", "/")));
}

function headers(config, authenticated = true) {
  const session = authenticated ? getStoredSession() : null;
  return {
    apikey: config.supabaseAnonKey,
    Authorization: `Bearer ${session?.access_token || config.supabaseAnonKey}`,
    "Content-Type": "application/json"
  };
}

async function request(path, options = {}) {
  const config = getConfig();
  if (!isConfigured(config)) throw new Error("Supabase nao configurado.");
  const response = await fetch(`${config.supabaseUrl}${path}`, {
    ...options,
      headers: { ...headers(config), ...options.headers }
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Supabase error ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const authService = {
  captureSessionFromUrl() {
    const hash = new URLSearchParams(globalThis.location.hash.replace(/^#\/?\??/, ""));
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    if (!accessToken) return null;
    const session = {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: decodeJwt(accessToken)
    };
    globalThis.localStorage?.setItem(SESSION_KEY, JSON.stringify(session));
    globalThis.location.hash = "#/app";
    return session;
  },

  getSession() {
    return getStoredSession();
  },

  async sendMagicLink(email) {
    const config = getConfig();
    if (!isConfigured(config)) return { demo: true };
    return request("/auth/v1/magiclink", {
      method: "POST",
      body: JSON.stringify({ email, options: { email_redirect_to: `${config.appUrl}/#/app` } })
    });
  },

  async resendInvite(email, campaignId) {
    const session = getStoredSession();
    if (!session?.access_token) return this.sendMagicLink(email);
    const response = await fetch("/api/invite", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, campaign_id: campaignId })
    });
    if (!response.ok) throw new Error((await response.json()).error || "Falha ao reenviar convite.");
    return response.json();
  },

  async signOut() {
    globalThis.localStorage?.removeItem(SESSION_KEY);
  }
};

export const dataService = {
  async getSessionContext() {
    const config = getConfig();
    const session = getStoredSession();
    if (isConfigured(config) && session?.access_token) {
      return this.getRemoteContext(session);
    }
    const data = loadDemo();
    return data;
  },

  async getRemoteContext(session) {
    const [campaigns, profiles, teams, memberships, locations, teamLocations, attendance] = await Promise.all([
      request("/rest/v1/campaigns?select=*&order=name.asc"),
      request("/rest/v1/profiles?select=*&order=full_name.asc"),
      request("/rest/v1/teams?select=*&order=name.asc"),
      request("/rest/v1/team_memberships?select=*"),
      request("/rest/v1/locations?select=*&order=name.asc"),
      request("/rest/v1/team_locations?select=*"),
      request("/rest/v1/attendance_records?select=*&order=checked_in_at.desc")
    ]);

    const profileTeamIds = memberships.reduce((index, item) => {
      index[item.profile_id] ||= [];
      index[item.profile_id].push(item.team_id);
      return index;
    }, {});
    const locationTeamIds = teamLocations.reduce((index, item) => {
      index[item.location_id] ||= [];
      index[item.location_id].push(item.team_id);
      return index;
    }, {});

    const hydratedProfiles = profiles.map((profile) => ({ ...profile, team_ids: profileTeamIds[profile.id] || [] }));
    const hydratedLocations = locations.map((location) => ({ ...location, team_ids: locationTeamIds[location.id] || [] }));
    const currentUser = hydratedProfiles.find((profile) => profile.id === session.user?.sub) || hydratedProfiles[0];

    return {
      currentUser,
      campaigns,
      teams,
      profiles: hydratedProfiles,
      locations: hydratedLocations,
      attendance: attendance.map((record) => ({
        ...record,
        id: record.id,
        campaign_id: record.campaign_id,
        team_id: record.team_id,
        location_id: record.location_id,
        profile_id: record.profile_id
      })),
      invalidAttempts: 0
    };
  },

  async getDashboard() {
    const data = loadDemo();
    const today = new Date().toISOString().slice(0, 10);
    const open = data.attendance.filter((item) => !item.checked_out_at);
    return {
      presentNow: open.length,
      checkinsToday: data.attendance.filter((item) => item.checked_in_at?.startsWith(today)).length,
      checkoutsToday: data.attendance.filter((item) => item.checked_out_at?.startsWith(today)).length,
      invalidAttempts: data.invalidAttempts || 0
    };
  },

  async createCampaign(input) {
    if (isConfigured(getConfig()) && getStoredSession()) {
      const [campaign] = await request("/rest/v1/campaigns?select=*", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(input)
      });
      return campaign;
    }
    const data = loadDemo();
    const campaign = { id: crypto.randomUUID(), status: "active", default_radius_meters: 200, ...input };
    data.campaigns.push(campaign);
    saveDemo(data);
    return campaign;
  },

  async createProfile(input) {
    if (isConfigured(getConfig()) && getStoredSession()) {
      const { team_id: teamId, ...profileInput } = input;
      const [profile] = await request("/rest/v1/profiles?select=*", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(profileInput)
      });
      if (teamId && ["coordinator", "collaborator"].includes(profile.role)) {
        await request("/rest/v1/team_memberships", {
          method: "POST",
          body: JSON.stringify({
            campaign_id: profile.campaign_id,
            team_id: teamId,
            profile_id: profile.id,
            role: profile.role
          })
        });
      }
      return { ...profile, team_ids: teamId ? [teamId] : [] };
    }
    const data = loadDemo();
    const cpf = formatCpf(input.cpf);
    const duplicate = data.profiles.find((profile) => (
      profile.campaign_id === input.campaign_id
      && (profile.email.toLowerCase() === String(input.email).toLowerCase() || profile.cpf === cpf)
    ));
    if (duplicate) throw new Error("CPF ou e-mail ja cadastrado nesta campanha.");
    const profile = { id: crypto.randomUUID(), status: "invited", team_ids: input.team_id ? [input.team_id] : [], ...input, cpf };
    data.profiles.push(profile);
    saveDemo(data);
    return profile;
  },

  async createTeam(input) {
    if (isConfigured(getConfig()) && getStoredSession()) {
      const [team] = await request("/rest/v1/teams?select=*", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(input)
      });
      return team;
    }
    const data = loadDemo();
    const team = { id: crypto.randomUUID(), ...input };
    data.teams.push(team);
    saveDemo(data);
    return team;
  },

  async createLocation(input) {
    if (isConfigured(getConfig()) && getStoredSession()) {
      const { team_id: teamId, team_ids: teamIds, ...locationInput } = input;
      const [location] = await request("/rest/v1/locations?select=*", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(locationInput)
      });
      const linkedTeamIds = teamIds || (teamId ? [teamId] : []);
      await Promise.all(linkedTeamIds.map((team) => request("/rest/v1/team_locations", {
        method: "POST",
        body: JSON.stringify({ campaign_id: location.campaign_id, team_id: team, location_id: location.id })
      })));
      return { ...location, team_ids: linkedTeamIds };
    }
    const data = loadDemo();
    const location = {
      id: crypto.randomUUID(),
      latitude: Number(input.latitude),
      longitude: Number(input.longitude),
      team_ids: input.team_ids || [],
      ...input
    };
    data.locations.push(location);
    saveDemo(data);
    return location;
  },

  async uploadSelfie({ campaignId, profileId, attendanceId, eventType, file }) {
    const extension = file?.type?.includes("png") ? "png" : "jpg";
    const path = buildPhotoPath({ campaignId, profileId, attendanceId, eventType, extension });
    const config = getConfig();
    if (!isConfigured(config)) return { path, signedUrl: "" };

    const buffer = await file.arrayBuffer();
    const upload = await fetch(`${config.supabaseUrl}/storage/v1/object/checkin-photos/${path}`, {
      method: "POST",
      headers: {
        apikey: config.supabaseAnonKey,
        Authorization: `Bearer ${config.supabaseAnonKey}`,
        "Content-Type": file.type || "image/jpeg",
        "x-upsert": "true"
      },
      body: buffer
    });
    if (!upload.ok) throw new Error(await upload.text());
    return { path };
  },

  async signSelfieUrl(path) {
    const config = getConfig();
    if (!isConfigured(config)) return "";
    const result = await request(`/storage/v1/object/sign/checkin-photos/${path}`, {
      method: "POST",
      body: JSON.stringify({ expiresIn: 300 })
    });
    return `${config.supabaseUrl}/storage/v1${result.signedURL}`;
  },

  async checkIn({ profile, location, teamId, position, distance, selfieFile }) {
    if (isConfigured(getConfig()) && getStoredSession()) {
      const attendanceId = crypto.randomUUID();
      const photo = await this.uploadSelfie({
        campaignId: profile.campaign_id,
        profileId: profile.id,
        attendanceId,
        eventType: "checkin",
        file: selfieFile
      });
      const [record] = await request("/rest/v1/attendance_records?select=*", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          id: attendanceId,
          campaign_id: profile.campaign_id,
          team_id: teamId,
          location_id: location.id,
          profile_id: profile.id,
          checkin_latitude: position.latitude,
          checkin_longitude: position.longitude,
          checkin_accuracy_meters: Math.round(position.accuracy || 0),
          checkin_distance_meters: distance,
          checkin_photo_path: photo.path
        })
      });
      return record;
    }
    const data = loadDemo();
    const attendanceId = crypto.randomUUID();
    const photo = await this.uploadSelfie({
      campaignId: profile.campaign_id,
      profileId: profile.id,
      attendanceId,
      eventType: "checkin",
      file: selfieFile
    });
    const record = {
      id: attendanceId,
      campaign_id: profile.campaign_id,
      team_id: teamId,
      location_id: location.id,
      profile_id: profile.id,
      checked_in_at: new Date().toISOString(),
      checked_out_at: null,
      checkin_latitude: position.latitude,
      checkin_longitude: position.longitude,
      checkin_accuracy_meters: Math.round(position.accuracy || 0),
      checkin_distance_meters: distance,
      checkin_photo_path: photo.path
    };
    data.attendance.push(record);
    saveDemo(data);
    return record;
  },

  async checkOut({ attendanceId, position, distance, selfieFile }) {
    if (isConfigured(getConfig()) && getStoredSession()) {
      const context = await this.getSessionContext();
      const attendance = context.attendance.find((item) => item.id === attendanceId);
      if (!attendance) throw new Error("Presenca aberta nao encontrada.");
      const photo = await this.uploadSelfie({
        campaignId: attendance.campaign_id,
        profileId: attendance.profile_id,
        attendanceId,
        eventType: "checkout",
        file: selfieFile
      });
      const [record] = await request(`/rest/v1/attendance_records?id=eq.${attendanceId}&select=*`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          checked_out_at: new Date().toISOString(),
          checkout_latitude: position.latitude,
          checkout_longitude: position.longitude,
          checkout_accuracy_meters: Math.round(position.accuracy || 0),
          checkout_distance_meters: distance,
          checkout_photo_path: photo.path
        })
      });
      return record;
    }
    const data = loadDemo();
    const attendance = data.attendance.find((item) => item.id === attendanceId);
    if (!attendance) throw new Error("Presenca aberta nao encontrada.");
    const photo = await this.uploadSelfie({
      campaignId: attendance.campaign_id,
      profileId: attendance.profile_id,
      attendanceId,
      eventType: "checkout",
      file: selfieFile
    });
    Object.assign(attendance, {
      checked_out_at: new Date().toISOString(),
      checkout_latitude: position.latitude,
      checkout_longitude: position.longitude,
      checkout_accuracy_meters: Math.round(position.accuracy || 0),
      checkout_distance_meters: distance,
      checkout_photo_path: photo.path
    });
    saveDemo(data);
    return attendance;
  }
};
