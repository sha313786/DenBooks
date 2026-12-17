import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const rawStaffCookie = cookieStore.get("dd_staff_session")?.value;
    if (!rawStaffCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let parsedSession: any = null;
    try {
      parsedSession = JSON.parse(decodeURIComponent(rawStaffCookie));
    } catch {
      return NextResponse.json({ error: "Invalid staff session" }, { status: 401 });
    }

    if (!parsedSession?.employeeId || !parsedSession?.token) {
      return NextResponse.json({ error: "Invalid staff session" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const requestedTenantId = searchParams.get("tenantId");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ wallets: [] });
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Resolve tenant_id from the employee record on the server
    const { data: emp } = await adminClient
      .from("employees")
      .select("tenant_id")
      .eq("id", parsedSession.employeeId)
      .maybeSingle();

    const tenantId = emp?.tenant_id || requestedTenantId;
    if (!tenantId) {
      return NextResponse.json({ wallets: [] });
    }

    const { data: wallets, error } = await adminClient
      .from("portal_wallets")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("name", { ascending: true });

    if (error) {
      return NextResponse.json({ wallets: [] });
    }

    return NextResponse.json({ wallets: wallets || [] });
  } catch {
    return NextResponse.json({ wallets: [] });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const rawStaffCookie = cookieStore.get("dd_staff_session")?.value;
    if (!rawStaffCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let parsedSession: any = null;
    try {
      parsedSession = JSON.parse(decodeURIComponent(rawStaffCookie));
    } catch {
      return NextResponse.json({ error: "Invalid staff session" }, { status: 401 });
    }

    if (!parsedSession?.employeeId || !parsedSession?.token) {
      return NextResponse.json({ error: "Invalid staff session" }, { status: 401 });
    }

    const body = await req.json();
    const { walletId, balance, last_topup_date, last_topup_amount } = body || {};
    if (!walletId || typeof balance !== "number") {
      return NextResponse.json({ error: "Invalid wallet update payload" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Server config missing" }, { status: 503 });
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: emp } = await adminClient
      .from("employees")
      .select("tenant_id")
      .eq("id", parsedSession.employeeId)
      .maybeSingle();

    if (!emp?.tenant_id) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    const updatePayload: Record<string, any> = { balance };
    if (last_topup_date !== undefined) updatePayload.last_topup_date = last_topup_date;
    if (last_topup_amount !== undefined) updatePayload.last_topup_amount = last_topup_amount;

    const { error } = await adminClient
      .from("portal_wallets")
      .update(updatePayload)
      .eq("id", walletId)
      .eq("tenant_id", emp.tenant_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Update failed" }, { status: 500 });
  }
}
