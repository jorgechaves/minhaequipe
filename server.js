import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { cwd, env } from "node:process";

const root = cwd();
const port = Number(env.PORT || 4174);

async function loadDotEnv() {
  const path = join(root, ".env");
  if (!existsSync(path)) return;
  const content = await readFile(path, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (!env[key]) env[key] = value;
  }
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function send(response, status, body, contentType = "text/plain; charset=utf-8") {
  response.writeHead(status, { "Content-Type": contentType });
  response.end(body);
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function decodeJwt(token) {
  const payload = token?.split(".")[1];
  if (!payload) return null;
  return JSON.parse(Buffer.from(payload.replaceAll("-", "+").replaceAll("_", "/"), "base64url").toString("utf8"));
}

async function supabaseAdmin(path, options = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase service role nao configurado no servidor.");
  }
  const response = await fetch(`${env.SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...options.headers
    }
  });
  if (!response.ok) throw new Error(await response.text());
  return response.status === 204 ? null : response.json();
}

function appConfigScript() {
  const config = {
    appUrl: env.APP_URL || `http://localhost:${port}`,
    supabaseUrl: env.SUPABASE_URL || "",
    supabaseAnonKey: env.SUPABASE_ANON_KEY || "",
    googleMapsApiKey: env.GOOGLE_MAPS_API_KEY || "",
    demoMode: env.DEMO_MODE !== "false"
  };
  return `window.__APP_CONFIG__ = ${JSON.stringify(config)};`;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://localhost:${port}`);

  if (url.pathname === "/api/invite" && request.method === "POST") {
    try {
      const bearer = request.headers.authorization?.replace(/^Bearer\s+/i, "");
      const claims = decodeJwt(bearer);
      if (!claims?.sub) {
        send(response, 401, JSON.stringify({ error: "Nao autenticado." }), "application/json; charset=utf-8");
        return;
      }

      const [actor] = await supabaseAdmin(`/rest/v1/profiles?id=eq.${claims.sub}&select=id,role,campaign_id,status`);
      if (!actor || actor.status !== "active" || !["administrator", "coordinator"].includes(actor.role)) {
        send(response, 403, JSON.stringify({ error: "Sem permissao para reenviar convite." }), "application/json; charset=utf-8");
        return;
      }

      const body = await readJsonBody(request);
      const invite = await supabaseAdmin("/auth/v1/admin/invite", {
        method: "POST",
        body: JSON.stringify({
          email: body.email,
          data: { campaign_id: body.campaign_id || actor.campaign_id },
          redirect_to: `${env.APP_URL || `http://localhost:${port}`}/#/app`
        })
      });
      send(response, 200, JSON.stringify(invite), "application/json; charset=utf-8");
    } catch (error) {
      send(response, 500, JSON.stringify({ error: error.message }), "application/json; charset=utf-8");
    }
    return;
  }

  if (url.pathname === "/public/env.js") {
    send(response, 200, appConfigScript(), "text/javascript; charset=utf-8");
    return;
  }

  const requestedPath = normalize(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = join(root, requestedPath);
  if (!filePath.startsWith(root) || !existsSync(filePath)) {
    const index = await readFile(join(root, "index.html"), "utf8");
    send(response, 200, index, mimeTypes[".html"]);
    return;
  }

  const body = await readFile(filePath);
  response.writeHead(200, { "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream" });
  response.end(body);
});

await loadDotEnv();

server.listen(port, "127.0.0.1", () => {
  console.log(`Minha Equipe running at http://localhost:${port}`);
});
