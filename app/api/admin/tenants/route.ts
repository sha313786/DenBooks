import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseRouteClient } from "@/lib/supabase-server";
import { isAdminEmail } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const SAMPLE_IDS = new Set(["ten_kerala_01", "ten_up_02", "ten_tn_03", "ten_bihar_04"]);
const SAMPLE_NAMES = new Set([
  "Malabar Akshaya e-Kendra",
  "Jan Seva Kendra Lucknow",
  "Madurai e-Sevai Maiyam",
  "Vasudha Kendra Patna",
  "Apex Digital Seva Center",
  "Apex Digital Seva Kendra",
]);

function getAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function verifySuperAdmin() {
  const authClient = await createSupabaseRouteClient();
  const {
    data: { user },
    error,
  } = await authClient.auth.getUser();
  if (error || !user || !isAdminEmail(user.email)) {
    return null;
  }
  return user;
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store, max-age=0" };

export async function GET() {
  try {
    const user = await verifySuperAdmin();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Super Admin access required." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const adminClient = getAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        { error: "Server configuration missing." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const { data, error } = await adminClient
      .from("tenants")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load tenants." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const tenants = (data || []).filter(
      (t: any) =>
        t &&
        !SAMPLE_IDS.has(t.id) &&
        !SAMPLE_NAMES.has(t.shop_name) &&
        typeof t.shop_name === "string" &&
        t.shop_name.trim().length > 0
    );

    return NextResponse.json({ tenants }, { headers: NO_STORE_HEADERS });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Server error loading tenants." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await verifySuperAdmin();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Super Admin access required." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const adminClient = getAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        { error: "Server configuration missing." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json();
    const tenantId = typeof body?.id === "string" ? body.id.trim() : "";
    if (!tenantId) {
      return NextResponse.json(
        { error: "Tenant id is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const allowed: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (typeof body.plan === "string") {
      allowed.plan = body.plan;
      allowed.subscription_plan = body.plan;
      allowed.subscription_tier = body.plan;
    }
    if (typeof body.status === "string") {
      allowed.status = body.status;
      const st = body.status.toLowerCase();
      allowed.subscription_status =
        st === "active"
          ? "ACTIVE"
          : st === "trial"
          ? "TRIAL_ACTIVE"
          : st === "suspended"
          ? "SUSPENDED"
          : st === "expired"
          ? "EXPIRED"
          : body.status.toUpperCase();
    }
    if (typeof body.subscription_expires_at === "string") {
      allowed.subscription_expires_at = body.subscription_expires_at;
    }
    if (typeof body.trial_ends_at === "string") allowed.trial_ends_at = body.trial_ends_at;
    if (typeof body.is_locked === "boolean") allowed.is_locked = body.is_locked;
    if (body.lock_reason === null || typeof body.lock_reason === "string") {
      allowed.lock_reason = body.lock_reason;
    }

    const { data, error } = await adminClient
      .from("tenants")
      .update(allowed)
      .eq("id", tenantId)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to update tenant." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ success: true, tenant: data }, { headers: NO_STORE_HEADERS });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Server error updating tenant." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await verifySuperAdmin();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Super Admin access required." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const adminClient = getAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        { error: "Server configuration missing." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const { searchParams } = new URL(req.url);
    const tenantId = (searchParams.get("id") || "").trim();
    if (!tenantId) {
      return NextResponse.json(
        { error: "Tenant id is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { error } = await adminClient.from("tenants").delete().eq("id", tenantId);
    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to delete tenant." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Server error deleting tenant." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
