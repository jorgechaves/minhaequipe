export function bindCameraInput(input, preview) {
  input?.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file || !preview) return;
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  });
}

export function selfieField(id, label) {
  return `
    <label class="field">
      <span>${label}</span>
      <input id="${id}" name="${id}" type="file" accept="image/*" capture="user" required />
    </label>
    <img id="${id}-preview" class="selfie-preview" alt="Previa da selfie" hidden />
  `;
}
