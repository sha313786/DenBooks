import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { hashPin, verifyPin } from "@/lib/staff-pin";
import {
  STAFF_SESSION_COOKIE,
  getStaffCookieOptions,
  signStaffSession,
} from "@/lib/staff-session";

// Simple sliding-window rate limiter (5 failed attempts / 15 min per IP + identifier)
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attemptStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = attemptStore.get(key);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = attemptStore.get(key);
  if (!entry || now > entry.resetAt) {
    attemptStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailures(key: string): void {
  attemptStore.delete(key);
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

const GENERIC_AUTH_ERROR = "Invalid credentials. Please verify your mobile number and PIN.";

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

    const rateKey = `${getClientIp(req)}::${identifier.toLowerCase()}`;
    const ipKey = `ip::${getClientIp(req)}`;
    const userLimit = checkRateLimit(rateKey);
    const ipLimit = checkRateLimit(ipKey);
    if (!userLimit.allowed || !ipLimit.allowed) {
      const retry = Math.max(userLimit.retryAfterSec, ipLimit.retryAfterSec);
      return NextResponse.json(
        { error: "Too many failed login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(retry) } }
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

    // Check PIN with scrypt / constant-time verification; generic error prevents user enumeration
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
      recordFailure(rateKey);
      recordFailure(ipKey);
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    clearFailures(rateKey);

    // Transparently upgrade legacy plaintext PINs to scrypt hash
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
