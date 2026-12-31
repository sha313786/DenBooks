import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { STAFF_SESSION_COOKIE, verifyStaffSession } from "@/lib/staff-session";

export const dynamic = "force-dynamic";

const ALLOWED_TX_TYPES = new Set(["income", "expense", "portal_topup"]);
const ALLOWED_PAYMENT_METHODS = new Set(["Cash", "UPI", "Bank Transfer"]);

// Strict allowlist to prevent mass assignment (never pass raw payload or tenant_id)
function pickTransactionFields(input: any, isInsert: boolean): Record<string, any> {
  const out: Record<string, any> = {};
  if (isInsert && typeof input?.id === "string" && input.id.length <= 80) {
    out.id = input.id;
  }
  if (typeof input?.transaction_date === "string") {
    out.transaction_date = input.transaction_date;
  }
  if (isInsert && typeof input?.type === "string" && ALLOWED_TX_TYPES.has(input.type)) {
    out.type = input.type;
  }
  if (typeof input?.category === "string") out.category = input.category.slice(0, 80);
  if (typeof input?.title === "string") out.title = input.title.slice(0, 200);
  if (typeof input?.description === "string" || input?.description === null) {
    out.description = input.description === null ? null : input.description.slice(0, 1000);
  }
  if (typeof input?.amount === "number" && Number.isFinite(input.amount) && input.amount >= 0) {
    out.amount = input.amount;
  }
  if (typeof input?.govt_fee === "number" && Number.isFinite(input.govt_fee) && input.govt_fee >= 0) {
    out.govt_fee = input.govt_fee;
  }
  if (
    typeof input?.service_charge === "number" &&
    Number.isFinite(input.service_charge) &&
    input.service_charge >= 0
  ) {
    out.service_charge = input.service_charge;
  }
  if (typeof input?.payment_method === "string" && ALLOWED_PAYMENT_METHODS.has(input.payment_method)) {
    out.payment_method = input.payment_method;
  }
  if (typeof input?.reference_id === "string" || input?.reference_id === null) {
    out.reference_id = input.reference_id === null ? null : input.reference_id.slice(0, 100);
  }
  if (typeof input?.customer_name === "string" || input?.customer_name === null) {
    out.customer_name = input.customer_name === null ? null : input.customer_name.slice(0, 120);
  }
  if (typeof input?.customer_phone === "string" || input?.customer_phone === null) {
    out.customer_phone = input.customer_phone === null ? null : input.customer_phone.slice(0, 20);
  }
  if (typeof input?.is_settled === "boolean") out.is_settled = input.is_settled;
  if (typeof input?.wallet_name === "string" || input?.wallet_name === null) {
    out.wallet_name = input.wallet_name === null ? null : input.wallet_name.slice(0, 80);
  }
  if (isInsert && typeof input?.employee_id === "string") {
    out.employee_id = input.employee_id.slice(0, 80);
  }
  if (isInsert && typeof input?.employee_name === "string") {
    out.employee_name = input.employee_name.slice(0, 120);
  }
  if (isInsert && typeof input?.invoice_number === "string") {
    out.invoice_number = input.invoice_number.slice(0, 60);
  }
  if (input?.payment_split && typeof input.payment_split === "object") {
    const cash = Number(input.payment_split.cash) || 0;
    const upi = Number(input.payment_split.upi) || 0;
    const credit = Number(input.payment_split.credit) || 0;
    if (cash >= 0 && upi >= 0 && credit >= 0) {
      out.payment_split = { cash, upi, credit };
    }
  } else if (input?.payment_split === null) {
    out.payment_split = null;
  }
  if (Array.isArray(input?.items)) {
    out.items = input.items.slice(0, 50).map((it: any) => ({
      id: typeof it?.id === "string" ? it.id.slice(0, 40) : "",
      service_name: typeof it?.service_name === "string" ? it.service_name.slice(0, 160) : "",
      wallet_id: typeof it?.wallet_id === "string" ? it.wallet_id.slice(0, 80) : "",
      wallet_name: typeof it?.wallet_name === "string" ? it.wallet_name.slice(0, 80) : "",
      online_payment: Math.max(0, Number(it?.online_payment) || 0),
      charges: Math.max(0, Number(it?.charges) || 0),
      total: Math.max(0, Number(it?.total) || 0),
    }));
  }
  return out;
}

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

  // Strict server-side tenant & branch resolution — never accept ?tenantId= or branchId from client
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
  return { adminClient, tenantId: emp.tenant_id as string, branchId, session };
}

export async function GET(req: Request) {
  try {
    const ctx = await resolveStaffTenant();
    if ("error" in ctx) return ctx.error;

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const employeeId = searchParams.get("employeeId");

    let query = ctx.adminClient
      .from("account_transactions")
      .select("*")
      .eq("tenant_id", ctx.tenantId)
      .order("created_at", { ascending: false });

    // Strict branch isolation so Main Branch and secondary branches never leak data
    if (ctx.branchId && !ctx.branchId.startsWith("br-main-")) {
      query = query.eq("branch_id", ctx.branchId);
    } else if (ctx.branchId) {
      query = query.or(`branch_id.is.null,branch_id.eq.${ctx.branchId}`);
    } else {
      query = query.is("branch_id", null);
    }

    if (date) {
      query = query.eq("transaction_date", date);
    }
    if (employeeId && employeeId !== "all") {
      query = query.eq("employee_id", employeeId);
    }
    if (!date) {
      query = query.limit(500);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Failed to load transactions" }, { status: 500 });
    }

    return NextResponse.json(
      { transactions: data || [] },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch {
    return NextResponse.json({ error: "Failed to load transactions" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await resolveStaffTenant();
    if ("error" in ctx) return ctx.error;

    const body = await req.json();
    const { action, id, payload } = body || {};
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Missing payload" }, { status: 400 });
    }

    if (action === "update") {
      if (!id || typeof id !== "string") {
        return NextResponse.json({ error: "Missing transaction id" }, { status: 400 });
      }
      const allowedUpdates = pickTransactionFields(payload, false);
      const { data, error } = await ctx.adminClient
        .from("account_transactions")
        .update(allowedUpdates)
        .eq("id", id)
        .eq("tenant_id", ctx.tenantId)
        .select()
        .maybeSingle();
      if (error) {
        return NextResponse.json({ error: "Transaction update failed" }, { status: 500 });
      }
      return NextResponse.json({ transaction: data });
    }

    const safeInsert = pickTransactionFields(payload, true);
    if (!safeInsert.type || typeof safeInsert.amount !== "number" || !safeInsert.title) {
      return NextResponse.json({ error: "Invalid transaction fields" }, { status: 400 });
    }
    safeInsert.tenant_id = ctx.tenantId;
    safeInsert.branch_id = ctx.branchId;
    safeInsert.employee_id = safeInsert.employee_id || ctx.session.employeeId;
    safeInsert.employee_name = safeInsert.employee_name || ctx.session.employeeName;

    const { data, error } = await ctx.adminClient
      .from("account_transactions")
      .insert(safeInsert)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Transaction save failed" }, { status: 500 });
    }

    return NextResponse.json({ transaction: data });
  } catch {
    return NextResponse.json({ error: "Transaction save failed" }, { status: 500 });
  }
}
