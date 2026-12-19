import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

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
    const date = searchParams.get("date");
    const employeeId = searchParams.get("employeeId");
    const requestedTenantId = searchParams.get("tenantId");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ transactions: [] });
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: emp } = await adminClient
      .from("employees")
      .select("tenant_id")
      .eq("id", parsedSession.employeeId)
      .maybeSingle();

    const tenantId = emp?.tenant_id || requestedTenantId;
    if (!tenantId) {
      return NextResponse.json({ transactions: [] });
    }

    let query = adminClient
      .from("account_transactions")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false });

    if (date) {
      query = query.eq("transaction_date", date);
    }
    if (employeeId && employeeId !== "all") {
      query = query.eq("employee_id", employeeId);
    }

    // Cap per-fetch rows to protect Supabase Free Tier egress as history grows
    if (!date) {
      query = query.limit(500);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ transactions: [] });
    }

    return NextResponse.json(
      { transactions: data || [] },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch {
    return NextResponse.json({ transactions: [] });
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
    const { action, id, payload } = body || {};
    if (!payload) {
      return NextResponse.json({ error: "Missing payload" }, { status: 400 });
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

    if (action === "update" && id) {
      const { data, error } = await adminClient
        .from("account_transactions")
        .update(payload)
        .eq("id", id)
        .eq("tenant_id", emp.tenant_id)
        .select()
        .maybeSingle();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ transaction: data });
    }

    const insertRow = { ...payload, tenant_id: emp.tenant_id };
    const { data, error } = await adminClient
      .from("account_transactions")
      .insert(insertRow)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ transaction: data });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Transaction save failed" }, { status: 500 });
  }
}
