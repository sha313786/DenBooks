import { supabase } from "@/lib/supabase";
import { getScopedStorageKey, resolveCurrentTenantId } from "@/lib/services/tenant";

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

function normalizePlugins(raw: any): FrontDeskPlugins {
  return {
    queueTokens: raw?.queueTokens ?? true,
    receptionIntake: raw?.receptionIntake ?? true,
    citizenRequests: raw?.citizenRequests ?? true,
  };
}

export function getFrontDeskPlugins(): FrontDeskPlugins {
  if (typeof window === "undefined") return DEFAULT_FRONT_DESK_PLUGINS;
  try {
    const scopedKey = getScopedStorageKey(STORAGE_KEY_PLUGINS);
    const raw = localStorage.getItem(scopedKey) || localStorage.getItem(STORAGE_KEY_PLUGINS);
    if (raw) {
      return normalizePlugins(JSON.parse(raw));
    }
  } catch {}
  return DEFAULT_FRONT_DESK_PLUGINS;
}

export async function fetchFrontDeskPlugins(): Promise<FrontDeskPlugins> {
  const localFallback = getFrontDeskPlugins();
  if (typeof window === "undefined") return localFallback;

  try {
    if (
      document.cookie.includes("dd_staff_session=") &&
      window.location.pathname.startsWith("/staff")
    ) {
      const tenantId = await resolveCurrentTenantId();
      const res = await fetch(
        `/api/staff/plugins${tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : ""}`
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.plugins) {
          const normalized = normalizePlugins(json.plugins);
          localStorage.setItem(getScopedStorageKey(STORAGE_KEY_PLUGINS, tenantId), JSON.stringify(normalized));
          return normalized;
        }
      }
      return localFallback;
    }

    const tenantId = await resolveCurrentTenantId();
    if (tenantId) {
      const { data } = await supabase
        .from("tenants")
        .select("frontdesk_plugins")
        .eq("id", tenantId)
        .maybeSingle();

      if (data?.frontdesk_plugins) {
        const normalized = normalizePlugins(data.frontdesk_plugins);
        localStorage.setItem(getScopedStorageKey(STORAGE_KEY_PLUGINS, tenantId), JSON.stringify(normalized));
        return normalized;
      }
    }
  } catch {}

  return localFallback;
}

export function saveFrontDeskPlugins(plugins: FrontDeskPlugins): void {
  if (typeof window === "undefined") return;
  try {
    const scopedKey = getScopedStorageKey(STORAGE_KEY_PLUGINS);
    localStorage.setItem(scopedKey, JSON.stringify(plugins));
    localStorage.setItem(STORAGE_KEY_PLUGINS, JSON.stringify(plugins));
    window.dispatchEvent(new CustomEvent("denbooks:plugins-changed", { detail: plugins }));

    resolveCurrentTenantId()
      .then((tenantId) => {
        if (!tenantId) return;
        localStorage.setItem(getScopedStorageKey(STORAGE_KEY_PLUGINS, tenantId), JSON.stringify(plugins));
        supabase
          .from("tenants")
          .update({ frontdesk_plugins: plugins })
          .eq("id", tenantId)
          .then(() => {});
      })
      .catch(() => {});
  } catch {}
}
