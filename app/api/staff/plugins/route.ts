import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const rawStaffCookie = cookieStore.get("dd_staff_session")?.value;
    if (!rawStaffCookie) {
      return NextResponse.json({ plugins: null }, { status: 401 });
    }

    let parsedSession: any = null;
    try {
      parsedSession = JSON.parse(decodeURIComponent(rawStaffCookie));
    } catch {
      return NextResponse.json({ plugins: null }, { status: 401 });
    }

    if (!parsedSession?.employeeId || !parsedSession?.token) {
      return NextResponse.json({ plugins: null }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const requestedTenantId = searchParams.get("tenantId");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ plugins: null });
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
      return NextResponse.json({ plugins: null });
    }

    const { data: tenant } = await adminClient
      .from("tenants")
      .select("frontdesk_plugins")
      .eq("id", tenantId)
      .maybeSingle();

    return NextResponse.json(
      { plugins: tenant?.frontdesk_plugins || null },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ plugins: null });
  }
}
