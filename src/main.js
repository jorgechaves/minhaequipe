import { renderLogin } from "./pages/login.js";
import { renderCollaboratorApp } from "./pages/collaborator.js";
import { renderPortal } from "./pages/portal.js";
import { authService } from "./services/supabaseClient.js";
import { dataService } from "./services/supabaseClient.js";

const app = document.querySelector("#app");

const routes = {
  "/": renderLogin,
  "/login": renderLogin,
  "/app": renderCollaboratorApp,
  "/portal": renderPortal
};

async function render() {
  authService.captureSessionFromUrl();
  const path = globalThis.location.hash.replace("#", "") || "/";
  const route = routes[path] || renderLogin;
  const context = await dataService.getSessionContext();
  await route(app, context);
}

globalThis.addEventListener("hashchange", render);
render();
