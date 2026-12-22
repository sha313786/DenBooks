import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { hashPin, verifyPin } from "@/lib/staff-pin";
import {
  STAFF_SESSION_COOKIE,
  getStaffCookieOptions,
  signStaffSession,
} from "@/lib/staff-session";

// 5 failed attempts / 15 min per IP + identifier (persistent in Supabase login_rate_limits table)
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const GENERIC_AUTH_ERROR = "Invalid credentials. Please verify your mobile number and PIN.";

// Ephemeral fallback ONLY if login_rate_limits table has not been applied yet
const fallbackStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

async function checkPersistentRateLimit(
  adminClient: SupabaseClient,
  key: string
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const nowMs = Date.now();
  try {
    const { data, error } = await adminClient
      .from("login_rate_limits")
      .select("count, reset_at")
      .eq("key", key)
      .maybeSingle();

    if (error) throw error;
    if (!data) return { allowed: true, retryAfterSec: 0 };

    const resetMs = new Date(data.reset_at).getTime();
    if (nowMs > resetMs) {
      return { allowed: true, retryAfterSec: 0 };
    }
    if (Number(data.count) >= MAX_ATTEMPTS) {
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((resetMs - nowMs) / 1000)) };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    const entry = fallbackStore.get(key);
    if (!entry || nowMs > entry.resetAt) return { allowed: true, retryAfterSec: 0 };
    if (entry.count >= MAX_ATTEMPTS) {
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - nowMs) / 1000)) };
    }
    return { allowed: true, retryAfterSec: 0 };
  }
}

async function recordPersistentFailure(
  adminClient: SupabaseClient,
  key: string
): Promise<void> {
  const nowMs = Date.now();
  const nextResetIso = new Date(nowMs + WINDOW_MS).toISOString();
  try {
    const { data, error } = await adminClient
      .from("login_rate_limits")
      .select("count, reset_at")
      .eq("key", key)
      .maybeSingle();

    if (error) throw error;

    if (!data || nowMs > new Date(data.reset_at).getTime()) {
      await adminClient.from("login_rate_limits").upsert(
        { key, count: 1, reset_at: nextResetIso, updated_at: new Date(nowMs).toISOString() },
        { onConflict: "key" }
      );
    } else {
      await adminClient
        .from("login_rate_limits")
        .update({
          count: Number(data.count) + 1,
          updated_at: new Date(nowMs).toISOString(),
        })
        .eq("key", key);
    }
  } catch {
    const entry = fallbackStore.get(key);
    if (!entry || nowMs > entry.resetAt) {
      fallbackStore.set(key, { count: 1, resetAt: nowMs + WINDOW_MS });
    } else {
      entry.count += 1;
    }
  }
}

async function clearPersistentFailures(
  adminClient: SupabaseClient,
  key: string
): Promise<void> {
  fallbackStore.delete(key);
  try {
    await adminClient.from("login_rate_limits").delete().eq("key", key);
  } catch {}
}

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
        { error: "Authentication service temporarily unavailable." },
        { status: 503 }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const ip = getClientIp(req);
    const rateKey = `user::${ip}::${identifier.toLowerCase()}`;
    const ipKey = `ip::${ip}`;

    const [userLimit, ipLimit] = await Promise.all([
      checkPersistentRateLimit(adminClient, rateKey),
      checkPersistentRateLimit(adminClient, ipKey),
    ]);

    if (!userLimit.allowed || !ipLimit.allowed) {
      const retry = Math.max(userLimit.retryAfterSec, ipLimit.retryAfterSec);
      return NextResponse.json(
        { error: "Too many failed login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(retry) } }
      );
    }

    const { data: employees, error } = await adminClient
      .from("employees")
      .select("id, tenant_id, name, phone, email, role, pin, is_active, permissions")
      .eq("is_active", true);

    if (error) {
      return NextResponse.json(
        { error: "Authentication service error." },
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

    let verified: any = null;
    let shouldRehash = false;
    for (const candidate of matched) {
      const result = verifyPin(pin, candidate.pin);
      if (result.ok) {
        verified = candidate;
        shouldRehash = result.needsRehash;
        break;
      }
    }

    if (!verified) {
      await Promise.all([
        recordPersistentFailure(adminClient, rateKey),
        recordPersistentFailure(adminClient, ipKey),
      ]);
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    await clearPersistentFailures(adminClient, rateKey);

    if (shouldRehash) {
      try {
        await adminClient
          .from("employees")
          .update({ pin: hashPin(pin) })
          .eq("id", verified.id)
          .eq("tenant_id", verified.tenant_id);
      } catch {}
    }

    let tenantProfile: any = undefined;
    if (verified.tenant_id) {
      const { data: t } = await adminClient
        .from("tenants")
        .select(
          "id, shop_name, name, owner_name, owner_phone, phone, address, state, center_code, service_type, logo_url, is_locked, status, lock_reason"
        )
        .eq("id", verified.tenant_id)
        .maybeSingle();
      if (t) {
        if (t.is_locked || t.status === "suspended") {
          return NextResponse.json(
            { error: "Access to this center is currently unavailable. Please contact your administrator." },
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

    const sessionToken = crypto.randomBytes(24).toString("base64url");
    const signedCookie = await signStaffSession({
      employeeId: verified.id,
      employeeName: verified.name,
      role: verified.role || "Staff",
      token: sessionToken,
    });

    const response = NextResponse.json({
      employee: {
        id: verified.id,
        name: verified.name,
        phone: verified.phone || "",
        role: verified.role || "Staff",
        permissions: verified.permissions || undefined,
      },
      tenant: tenantProfile,
    });

    response.cookies.set(STAFF_SESSION_COOKIE, signedCookie, getStaffCookieOptions());
    return response;
  } catch {
    return NextResponse.json({ error: "Staff login failed." }, { status: 500 });
  }
}
