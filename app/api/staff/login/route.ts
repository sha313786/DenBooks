import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function digitsOnly(val: string | null | undefined): string {
  return (val || "").replace(/\D/g, "");
}

function phonesMatch(stored: string | null | undefined, inputDigits: string): boolean {
  if (!stored || !inputDigits) return false;
  const storedDigits = digitsOnly(stored);
  if (!storedDigits) return false;
  if (storedDigits === inputDigits) return true;
  if (storedDigits.length >= 10 && inputDigits.length >= 10) {
    return storedDigits.slice(-10) === inputDigits.slice(-10);
  }
  return false;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body?.identifier || "").trim();
    const pin = String(body?.pin || "").trim();

    if (!identifier || !pin) {
      return NextResponse.json(
        { error: "Mobile number/name and PIN are required." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Server auth config unavailable", fallback: true },
        { status: 503 }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: employees, error } = await adminClient
      .from("employees")
      .select("id, tenant_id, name, phone, email, role, pin, is_active, permissions")
      .eq("is_active", true);

    if (error) {
      return NextResponse.json(
        { error: error.message, fallback: true },
        { status: 500 }
      );
    }

    const cleanInput = identifier.toLowerCase();
    const inputDigits = digitsOnly(identifier);

    const matched = (employees || []).filter(
      (e: any) =>
        (e.phone && e.phone.toLowerCase().trim() === cleanInput) ||
        phonesMatch(e.phone, inputDigits) ||
        (e.name && e.name.toLowerCase().trim() === cleanInput) ||
        (e.email && e.email.toLowerCase().trim() === cleanInput)
    );

    if (matched.length === 0) {
      return NextResponse.json(
        { error: "No active employee account found with this phone number or name." },
        { status: 404 }
      );
    }

    const verified = matched.find((e: any) => String(e.pin || "").trim() === pin);
    if (!verified) {
      return NextResponse.json(
        { error: "Incorrect 4-digit PIN. Please try again or ask admin." },
        { status: 401 }
      );
    }

    let tenantProfile: any = undefined;
    if (verified.tenant_id) {
      const { data: t } = await adminClient
        .from("tenants")
        .select("id, shop_name, name, owner_name, owner_phone, phone, address, state, center_code, service_type, logo_url, is_locked, status, lock_reason")
        .eq("id", verified.tenant_id)
        .maybeSingle();
      if (t) {
        if (t.is_locked || t.status === "suspended") {
          return NextResponse.json(
            { error: t.lock_reason || "This center has been temporarily locked by Super Admin." },
            { status: 403 }
          );
        }
        tenantProfile = {
          id: t.id,
          name: t.shop_name || t.name || "DenBooks Center",
          owner: t.owner_name || "",
          phone: t.owner_phone || t.phone || "",
          address: t.address || "",
          state: t.state || "Kerala",
          centerCode: t.center_code || "",
          serviceType: t.service_type || "Citizen Service Center / CSC",
          logoUrl: t.logo_url || "",
        };
      }
    }

    return NextResponse.json({
      employee: {
        id: verified.id,
        tenant_id: verified.tenant_id || undefined,
        name: verified.name,
        phone: verified.phone || "",
        role: verified.role || "Staff",
        permissions: verified.permissions || undefined,
      },
      tenant: tenantProfile,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Staff login failed", fallback: true },
      { status: 500 }
    );
  }
}
