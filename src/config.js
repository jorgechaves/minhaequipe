export function getConfig() {
  const config = globalThis.window?.__APP_CONFIG__ || {};
  return {
    appUrl: config.appUrl || globalThis.location?.origin || "",
    supabaseUrl: config.supabaseUrl || "",
    supabaseAnonKey: config.supabaseAnonKey || "",
    googleMapsApiKey: config.googleMapsApiKey || "",
    demoMode: config.demoMode !== false
  };
}

export function isConfigured(config = getConfig()) {
  return Boolean(config.supabaseUrl && config.supabaseAnonKey);
}
