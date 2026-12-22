import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { STAFF_SESSION_COOKIE, verifyStaffSession } from "@/lib/staff-session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const session = await verifyStaffSession(cookieStore.get(STAFF_SESSION_COOKIE)?.value);
    if (!session) {
      return NextResponse.json({ plugins: null }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ plugins: null }, { status: 503 });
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
      return NextResponse.json({ plugins: null }, { status: 403 });
    }

    const { data: tenant } = await adminClient
      .from("tenants")
      .select("frontdesk_plugins")
      .eq("id", emp.tenant_id)
      .maybeSingle();

    return NextResponse.json(
      { plugins: tenant?.frontdesk_plugins || null },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ plugins: null }, { status: 500 });
  }
}
