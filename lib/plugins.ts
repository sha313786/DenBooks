export interface FrontDeskPlugins {
  queueTokens: boolean;
  receptionIntake: boolean;
  citizenRequests: boolean;
}

export const DEFAULT_FRONT_DESK_PLUGINS: FrontDeskPlugins = {
  queueTokens: true,
  receptionIntake: true,
  citizenRequests: true,
};

const STORAGE_KEY_PLUGINS = "denbooks_frontdesk_plugins_v1";

export function getFrontDeskPlugins(): FrontDeskPlugins {
  if (typeof window === "undefined") return DEFAULT_FRONT_DESK_PLUGINS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PLUGINS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        queueTokens: parsed.queueTokens ?? true,
        receptionIntake: parsed.receptionIntake ?? true,
        citizenRequests: parsed.citizenRequests ?? true,
      };
    }
  } catch {}
  return DEFAULT_FRONT_DESK_PLUGINS;
}

export function saveFrontDeskPlugins(plugins: FrontDeskPlugins): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_PLUGINS, JSON.stringify(plugins));
    window.dispatchEvent(new CustomEvent("denbooks:plugins-changed", { detail: plugins }));
  } catch {}
}
