import { supabase } from "@/lib/supabase";

let cachedUserId: string | null = null;
let cachedTenantId: string | null = null;

export function getCachedTenantId(): string | null {
  if (cachedTenantId) return cachedTenantId;
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("denbooks_current_tenant");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.id) return String(parsed.id);
      }
    } catch {}
  }
  return null;
}

export function clearTenantCache(): void {
  cachedUserId = null;
  cachedTenantId = null;
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("denbooks_current_tenant");
    } catch {}
  }
}

export function getScopedStorageKey(baseKey: string, explicitTenantId?: string | null): string {
  const tid = explicitTenantId ?? getCachedTenantId();
  return tid ? `${baseKey}_${tid}` : baseKey;
}

export async function resolveCurrentTenantId(): Promise<string | null> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return getCachedTenantId();
    }

    if (cachedUserId === user.id && cachedTenantId) {
      return cachedTenantId;
    }

    // 1. Check tenant_users mapping
    const { data: membership } = await supabase
      .from("tenant_users")
      .select("tenant_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (membership?.tenant_id) {
      cachedUserId = user.id;
      cachedTenantId = membership.tenant_id;
      return cachedTenantId;
    }

    // 2. Fallback: check tenants by owner_email or id = user.id
    if (user.email) {
      const { data: byEmail } = await supabase
        .from("tenants")
        .select("id")
        .eq("owner_email", user.email)
        .limit(1)
        .maybeSingle();

      if (byEmail?.id) {
        cachedUserId = user.id;
        cachedTenantId = byEmail.id;
        return cachedTenantId;
      }
    }

    // 3. Fallback to user.id as tenant scope & ensure tenants row exists so FK constraints succeed
    try {
      await supabase.from("tenants").upsert(
        {
          id: user.id,
          name: user.user_metadata?.shop_name || "DenBooks Center",
          shop_name: user.user_metadata?.shop_name || "DenBooks Center",
          owner_name: user.user_metadata?.full_name || "Center Owner",
          owner_email: user.email || "",
          owner_phone: user.user_metadata?.phone || "",
        },
        { onConflict: "id" }
      );
    } catch {}

    cachedUserId = user.id;
    cachedTenantId = user.id;
    return cachedTenantId;
  } catch {
    return getCachedTenantId();
  }
}
