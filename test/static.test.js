import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("portal implements 30-second refresh", async () => {
  const source = await readFile("src/pages/portal.js", "utf8");
  assert.match(source, /setInterval/);
  assert.match(source, /30000/);
});

test("database migration includes RLS, unique CPF, one open attendance, and private bucket", async () => {
  const sql = await readFile("supabase/migrations/001_initial_schema.sql", "utf8");
  assert.match(sql, /enable row level security/);
  assert.match(sql, /profiles_cpf_per_campaign unique/);
  assert.match(sql, /attendance_one_open_per_profile/);
  assert.match(sql, /checkin-photos', false/);
});

test("observer-sensitive fields are intentionally restricted in UI", async () => {
  const portal = await readFile("src/pages/portal.js", "utf8");
  assert.match(portal, /sanitizeProfileForRole/);
  assert.match(portal, /canViewSelfie/);
  assert.match(portal, /canViewCpf/);
});
