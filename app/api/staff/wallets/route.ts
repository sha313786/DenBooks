import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { STAFF_SESSION_COOKIE, verifyStaffSession } from "@/lib/staff-session";

export const dynamic = "force-dynamic";

async function resolveStaffTenant() {
  const cookieStore = await cookies();
  const session = await verifyStaffSession(cookieStore.get(STAFF_SESSION_COOKIE)?.value);
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !serviceKey) {
    return { error: NextResponse.json({ error: "Server config missing" }, { status: 503 }) };
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Strict server-side tenant resolution — never accept ?tenantId= from client
  const { data: emp } = await adminClient
    .from("employees")
    .select("tenant_id")
    .eq("id", session.employeeId)
    .eq("is_active", true)
    .maybeSingle();

  if (!emp?.tenant_id) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { adminClient, tenantId: emp.tenant_id as string };
}

export async function GET() {
  try {
    const ctx = await resolveStaffTenant();
    if ("error" in ctx) return ctx.error;

    const { data: wallets, error } = await ctx.adminClient
      .from("portal_wallets")
      .select("id, name, category, balance, min_alert_balance, last_topup_date, last_topup_amount")
      .eq("tenant_id", ctx.tenantId)
      .order("name", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Failed to load wallets" }, { status: 500 });
    }

    return NextResponse.json(
      { wallets: wallets || [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ error: "Failed to load wallets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await resolveStaffTenant();
    if ("error" in ctx) return ctx.error;

    const body = await req.json();
    const walletId = typeof body?.walletId === "string" ? body.walletId.trim() : "";
    const balance = body?.balance;
    if (!walletId || typeof balance !== "number" || !Number.isFinite(balance) || balance < 0) {
      return NextResponse.json({ error: "Invalid wallet update payload" }, { status: 400 });
    }

    // Strict allowlist to prevent mass assignment
    const updatePayload: Record<string, any> = { balance };
    if (typeof body?.last_topup_date === "string" || body?.last_topup_date === null) {
      updatePayload.last_topup_date = body.last_topup_date;
    }
    if (typeof body?.last_topup_amount === "number" && Number.isFinite(body.last_topup_amount)) {
      updatePayload.last_topup_amount = body.last_topup_amount;
    }

    const { error } = await ctx.adminClient
      .from("portal_wallets")
      .update(updatePayload)
      .eq("id", walletId)
      .eq("tenant_id", ctx.tenantId);

    if (error) {
      return NextResponse.json({ error: "Wallet update failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Wallet update failed" }, { status: 500 });
  }
}
