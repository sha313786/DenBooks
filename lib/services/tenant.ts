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

export function isStaffPortalClient(): boolean {
  if (typeof window === "undefined") return false;
  if (!window.location.pathname.startsWith("/staff")) return false;
  try {
    return Boolean(localStorage.getItem("dd_staff_session_v2"));
  } catch {
    return false;
  }
}

export async function resolveCurrentTenantId(): Promise<string | null> {
  // Fast path: on /staff portal, API routes authenticate securely via HttpOnly HMAC-signed dd_staff_session cookie
  if (isStaffPortalClient()) {
    return getCachedTenantId();
  }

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

    // 2. Check tenants by owner_email first (prevents creating duplicate accounts on login)
    if (user.email) {
      const { data: byEmail } = await supabase
        .from("tenants")
        .select("id")
        .ilike("owner_email", user.email.trim())
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (byEmail?.id) {
        cachedUserId = user.id;
        cachedTenantId = byEmail.id;
        return cachedTenantId;
      }
    }

    // 3. Fallback: check tenants by id = user.id
    const { data: byId } = await supabase
      .from("tenants")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (byId?.id) {
      cachedUserId = user.id;
      cachedTenantId = byId.id;
      return cachedTenantId;
    }

    // 4. Only insert a default tenant row if NO row exists (never overwrite saved profile!)
    try {
      await supabase.from("tenants").upsert(
        {
          id: user.id,
          name: user.user_metadata?.shop_name || "DenBooks Center",
          shop_name: user.user_metadata?.shop_name || "DenBooks Center",
          owner_name: user.user_metadata?.full_name || "Center Owner",
          owner_email: (user.email || "").trim(),
          owner_phone: user.user_metadata?.phone || "",
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
    } catch {}

    cachedUserId = user.id;
    cachedTenantId = user.id;
    return cachedTenantId;
  } catch {
    return getCachedTenantId();
  }
}
