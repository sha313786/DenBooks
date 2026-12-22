import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseRouteClient } from "@/lib/supabase-server";
import { isAdminEmail } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const PUBLIC_FIELDS = [
  "upi_id",
  "payee_name",
  "company_name",
  "company_address",
  "support_email",
  "whatsapp_number",
  "starter_monthly_price",
  "starter_yearly_price",
  "pro_monthly_price",
  "pro_yearly_price",
  "multi_monthly_price",
  "multi_yearly_price",
] as const;

function getAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET() {
  try {
    const adminClient = getAdminClient();
    if (!adminClient) {
      return NextResponse.json({ config: null }, { headers: { "Cache-Control": "no-store, max-age=0" } });
    }

    const { data, error } = await adminClient
      .from("platform_settings")
      .select(PUBLIC_FIELDS.join(", "))
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ config: null }, { headers: { "Cache-Control": "no-store, max-age=0" } });
    }

    return NextResponse.json(
      { config: data },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ config: null }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  }
}

export async function POST(req: Request) {
  try {
    // Strictly Super Admin only
    const authClient = await createSupabaseRouteClient();
    const {
      data: { user },
      error: authErr,
    } = await authClient.auth.getUser();

    if (authErr || !user || !isAdminEmail(user.email)) {
      return NextResponse.json(
        { error: "Unauthorized. Super Admin access required." },
        { status: 401 }
      );
    }

    const adminClient = getAdminClient();
    if (!adminClient) {
      return NextResponse.json({ error: "Server config missing" }, { status: 503 });
    }

    const body = await req.json();
    const safeUpdate: Record<string, any> = {
      id: "default",
      updated_at: new Date().toISOString(),
    };

    for (const key of PUBLIC_FIELDS) {
      if (body?.[key] !== undefined && body?.[key] !== null) {
        if (key.endsWith("_price")) {
          const n = Number(body[key]);
          if (Number.isFinite(n) && n >= 0) safeUpdate[key] = n;
        } else {
          safeUpdate[key] = String(body[key]).trim().slice(0, 300);
        }
      }
    }

    const { data, error } = await adminClient
      .from("platform_settings")
      .upsert(safeUpdate, { onConflict: "id" })
      .select(PUBLIC_FIELDS.join(", "))
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save platform settings" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, config: data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to save platform settings" },
      { status: 500 }
    );
  }
}
