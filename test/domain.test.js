import test from "node:test";
import assert from "node:assert/strict";

import { formatCpf, isValidCpf } from "../src/domain/cpf.js";
import { distanceMeters, isInsideRadius } from "../src/domain/geo.js";
import { validateAttendanceAction } from "../src/domain/attendance.js";
import { canViewCpf, canViewSelfie, Roles, sanitizeProfileForRole } from "../src/domain/permissions.js";

test("validates and formats CPF", () => {
  assert.equal(isValidCpf("529.982.247-25"), true);
  assert.equal(isValidCpf("111.111.111-11"), false);
  assert.equal(formatCpf("52998224725"), "529.982.247-25");
});

test("calculates radius checks", () => {
  const location = { latitude: -23.55052, longitude: -46.633308 };
  const near = { latitude: -23.5506, longitude: -46.6334 };
  const far = { latitude: -23.5606, longitude: -46.6434 };
  assert.equal(isInsideRadius(near, location, 200).allowed, true);
  assert.equal(isInsideRadius(far, location, 200).allowed, false);
  assert.equal(distanceMeters(location, location), 0);
});

test("blocks new check-in while attendance is open", () => {
  const result = validateAttendanceAction({
    profile: { status: "active" },
    location: { latitude: 0, longitude: 0 },
    position: { latitude: 0, longitude: 0 },
    radiusMeters: 200,
    openAttendance: { id: "open" },
    eventType: "checkin",
    hasSelfie: true,
    online: true
  });
  assert.equal(result.ok, false);
  assert.match(result.reason, /aberto/);
});

test("requires selfie and internet for attendance", () => {
  const base = {
    profile: { status: "active" },
    location: { latitude: 0, longitude: 0 },
    position: { latitude: 0, longitude: 0 },
    radiusMeters: 200,
    openAttendance: null,
    eventType: "checkin"
  };
  assert.equal(validateAttendanceAction({ ...base, hasSelfie: false, online: true }).ok, false);
  assert.equal(validateAttendanceAction({ ...base, hasSelfie: true, online: false }).ok, false);
});

test("applies role data visibility rules", () => {
  const profile = { full_name: "Ana", cpf: "52998224725" };
  assert.equal(canViewCpf(Roles.OBSERVER), false);
  assert.equal(sanitizeProfileForRole(profile, Roles.OBSERVER).cpf, undefined);
  assert.equal(canViewCpf(Roles.COORDINATOR), true);
});

test("allows selfie access only for authorized roles", () => {
  const attendance = { team_id: "team-1", profile_id: "person-1" };
  assert.equal(canViewSelfie({ role: Roles.ADMIN }, attendance), true);
  assert.equal(canViewSelfie({ role: Roles.COORDINATOR, team_ids: ["team-1"] }, attendance), true);
  assert.equal(canViewSelfie({ role: Roles.OBSERVER }, attendance), false);
});
