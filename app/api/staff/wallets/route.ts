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

  // Strict server-side tenant & branch resolution — never accept ?tenantId= from client
  const { data: emp } = await adminClient
    .from("employees")
    .select("tenant_id, branch_id")
    .eq("id", session.employeeId)
    .eq("is_active", true)
    .maybeSingle();

  if (!emp?.tenant_id) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  const branchId = typeof emp.branch_id === "string" && emp.branch_id.trim() ? emp.branch_id.trim() : null;
  return { adminClient, tenantId: emp.tenant_id as string, branchId };
}

export async function GET() {
  try {
    const ctx = await resolveStaffTenant();
    if ("error" in ctx) return ctx.error;

    let walletQuery = ctx.adminClient
      .from("portal_wallets")
      .select("id, name, category, balance, min_alert_balance, last_topup_date, last_topup_amount, branch_id")
      .eq("tenant_id", ctx.tenantId)
      .order("name", { ascending: true });

    // Strict branch isolation for staff portal wallets
    if (ctx.branchId && !ctx.branchId.startsWith("br-main-")) {
      walletQuery = walletQuery.eq("branch_id", ctx.branchId);
    } else if (ctx.branchId) {
      walletQuery = walletQuery.or(`branch_id.is.null,branch_id.eq.${ctx.branchId}`);
    } else {
      walletQuery = walletQuery.is("branch_id", null);
    }

    const { data: wallets, error } = await walletQuery;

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

const MAX_WALLET_DELTA = 500000;
const ALLOWED_REASONS = new Set(["topup", "bank_credit", "deduction"]);

export async function POST(req: Request) {
  try {
    const ctx = await resolveStaffTenant();
    if ("error" in ctx) return ctx.error;

    const body = await req.json();
    const walletId = typeof body?.walletId === "string" ? body.walletId.trim() : "";
    const delta = body?.delta;
    const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

    // Reject arbitrary absolute balance overwrites from staff clients
    if (
      !walletId ||
      typeof delta !== "number" ||
      !Number.isFinite(delta) ||
      delta === 0 ||
      Math.abs(delta) > MAX_WALLET_DELTA ||
      !ALLOWED_REASONS.has(reason)
    ) {
      return NextResponse.json(
        { error: "Invalid wallet transaction delta payload" },
        { status: 400 }
      );
    }

    if (reason === "deduction" && delta > 0) {
      return NextResponse.json(
        { error: "Deduction delta must be negative" },
        { status: 400 }
      );
    }
    if ((reason === "topup" || reason === "bank_credit") && delta < 0) {
      return NextResponse.json(
        { error: "Credit/topup delta must be positive" },
        { status: 400 }
      );
    }

    // Fetch authoritative current balance scoped strictly to the staff's tenant
    const { data: currentWallet, error: fetchErr } = await ctx.adminClient
      .from("portal_wallets")
      .select("id, balance")
      .eq("id", walletId)
      .eq("tenant_id", ctx.tenantId)
      .maybeSingle();

    if (fetchErr || !currentWallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const currentBalance = Number(currentWallet.balance) || 0;
    const nextBalance = Math.max(0, Number((currentBalance + delta).toFixed(2)));

    // Strict allowlist update computed entirely server-side
    const updatePayload: Record<string, any> = { balance: nextBalance };
    if (delta > 0) {
      updatePayload.last_topup_date = new Date().toISOString();
      updatePayload.last_topup_amount = Number(delta.toFixed(2));
    }

    const { error } = await ctx.adminClient
      .from("portal_wallets")
      .update(updatePayload)
      .eq("id", walletId)
      .eq("tenant_id", ctx.tenantId);

    if (error) {
      return NextResponse.json({ error: "Wallet update failed" }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, balance: nextBalance },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ error: "Wallet update failed" }, { status: 500 });
  }
}
