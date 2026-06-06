export function html(strings, ...values) {
  return strings.reduce((result, string, index) => `${result}${string}${values[index] ?? ""}`, "");
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function button(label, options = {}) {
  const { variant = "primary", id = "", type = "button", icon = "" } = options;
  return `<button ${id ? `id="${id}"` : ""} class="btn ${variant}" type="${type}">${icon}${escapeHtml(label)}</button>`;
}

export function badge(label, tone = "neutral") {
  return `<span class="badge ${tone}">${escapeHtml(label)}</span>`;
}

export function field({ label, name, type = "text", value = "", required = false, placeholder = "", step = "" }) {
  return html`
    <label class="field">
      <span>${escapeHtml(label)}</span>
      <input name="${name}" type="${type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" ${step ? `step="${escapeHtml(step)}"` : ""} ${required ? "required" : ""} />
    </label>
  `;
}

export function selectField({ label, name, options, value = "" }) {
  return html`
    <label class="field">
      <span>${escapeHtml(label)}</span>
      <select name="${name}">
        ${options.map((option) => `<option value="${escapeHtml(option.value)}" ${option.value === value ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("")}
      </select>
    </label>
  `;
}

export function statCard(label, value, tone = "neutral") {
  return html`
    <article class="stat ${tone}">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </article>
  `;
}

export function renderTable(headers, rows) {
  return html`
    <div class="table-wrap">
      <table>
        <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
        <tbody>${rows.join("")}</tbody>
      </table>
    </div>
  `;
}

export function toast(message, tone = "info") {
  const node = document.querySelector("#toast");
  if (!node) return;
  node.className = `toast ${tone}`;
  node.textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    node.textContent = "";
    node.className = "toast";
  }, 4500);
}
