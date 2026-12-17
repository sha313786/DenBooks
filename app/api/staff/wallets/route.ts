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
