import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("magic-link route, collaborator app, and portal entrypoints exist", async () => {
  const login = await readFile("src/pages/login.js", "utf8");
  const collaborator = await readFile("src/pages/collaborator.js", "utf8");
  const portal = await readFile("src/pages/portal.js", "utf8");

  assert.match(login, /sendMagicLink/);
  assert.match(collaborator, /Fazer check-in/);
  assert.match(collaborator, /Fazer checkout/);
  assert.match(portal, /Mapa de locais/);
});

test("collaborator flow blocks outside-radius and missing selfie through shared validation", async () => {
  const collaborator = await readFile("src/pages/collaborator.js", "utf8");
  assert.match(collaborator, /validateAttendanceAction/);
  assert.match(collaborator, /hasSelfie: Boolean\(file\)/);
  assert.match(collaborator, /radiusMeters: context\.campaign\.default_radius_meters/);
});

test("responsive CSS includes mobile and desktop constraints", async () => {
  const css = await readFile("src/styles.css", "utf8");
  assert.match(css, /@media \(max-width: 860px\)/);
  assert.match(css, /@media \(max-width: 520px\)/);
  assert.match(css, /grid-template-columns: repeat\(4/);
});
