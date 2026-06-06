import { authService } from "../services/supabaseClient.js";
import { button, html, toast } from "../components/ui.js";
import { getConfig, isConfigured } from "../config.js";

export async function renderLogin(app) {
  const config = getConfig();
  app.innerHTML = html`
    <main class="login-shell">
      <section class="login-panel">
        <div>
          <p class="eyebrow">Minha Equipe</p>
          <h1>Controle de equipes em campo</h1>
          <p class="muted">Acesso por link enviado ao e-mail cadastrado.</p>
        </div>
        <form id="login-form" class="stack">
          <label class="field">
            <span>E-mail</span>
            <input name="email" type="email" autocomplete="email" required placeholder="voce@campanha.com" />
          </label>
          ${button("Enviar link de acesso", { type: "submit" })}
          <p class="muted small">${isConfigured(config) ? "Supabase configurado." : "Modo demonstracao ativo ate configurar Supabase."}</p>
        </form>
        <div class="quick-links">
          <a href="#/app">Abrir app do colaborador</a>
          <a href="#/portal">Abrir portal</a>
        </div>
      </section>
      <div id="toast" class="toast"></div>
    </main>
  `;

  app.querySelector("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await authService.sendMagicLink(String(form.get("email")));
    toast("Se o e-mail estiver cadastrado e ativo, o link sera enviado.", "success");
  });
}
