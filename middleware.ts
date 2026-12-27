import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { isAdminEmail } from "@/lib/admin-auth";
import { STAFF_SESSION_COOKIE, verifyStaffSession } from "@/lib/staff-session";

function buildCspHeader(nonce: string): string {
  const isProd = process.env.NODE_ENV === "production";
  const scriptSrc = isProd
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' https://checkout.razorpay.com`
    : `'self' 'nonce-${nonce}' 'unsafe-eval' 'unsafe-inline' https://checkout.razorpay.com`;

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://wa.me https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com",
    "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

function attachCsp(res: NextResponse, csp: string): NextResponse {
  // Report-Only first so violations can be audited before switching to enforcement
  res.headers.set("Content-Security-Policy-Report-Only", csp);
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const nonce = btoa(crypto.randomUUID());
  const cspHeader = buildCspHeader(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy-Report-Only", cspHeader);

  const isAuthEntryRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/admin/login" ||
    pathname === "/staff/login";

  const isAdminRoute =
    pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isStaffRoute = pathname.startsWith("/staff") && !pathname.startsWith("/staff/login");

  if (!isAuthEntryRoute && !isAdminRoute && !isDashboardRoute && !isStaffRoute) {
    return attachCsp(NextResponse.next({ request: { headers: requestHeaders } }), cspHeader);
  }

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  let verifiedUserEmail: string | null = null;
  let hasVerifiedSupabaseUser = false;

  if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("placeholder.supabase.co")) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: requestHeaders } });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      hasVerifiedSupabaseUser = true;
      verifiedUserEmail = user.email ?? null;
    }
  }

  // Strictly verify HMAC-SHA256 signed HttpOnly staff session cookie server-side
  const rawStaffCookie = request.cookies.get(STAFF_SESSION_COOKIE)?.value;
  const verifiedStaffSession = await verifyStaffSession(rawStaffCookie);
  const hasValidStaffCookie = Boolean(verifiedStaffSession);

  if (isAuthEntryRoute) {
    const isStaffSwitch =
      pathname === "/staff/login" && request.nextUrl.searchParams.get("switch") === "true";

    if (isStaffSwitch) {
      response.cookies.set(STAFF_SESSION_COOKIE, "", {
        path: "/",
        maxAge: 0,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
      return attachCsp(response, cspHeader);
    }

    if (hasVerifiedSupabaseUser) {
      const target = isAdminEmail(verifiedUserEmail) ? "/admin/super" : "/dashboard";
      return attachCsp(NextResponse.redirect(new URL(target, request.url)), cspHeader);
    }
    if (hasValidStaffCookie && (pathname === "/" || pathname === "/staff/login")) {
      return attachCsp(NextResponse.redirect(new URL("/staff", request.url)), cspHeader);
    }
    return attachCsp(response, cspHeader);
  }

  if (isAdminRoute) {
    if (!hasVerifiedSupabaseUser || !isAdminEmail(verifiedUserEmail)) {
      return attachCsp(NextResponse.redirect(new URL("/admin/login", request.url)), cspHeader);
    }
    return attachCsp(response, cspHeader);
  }

  if (isDashboardRoute) {
    const hasOfflineAdminFallback =
      (!supabaseUrl || supabaseUrl.includes("placeholder.supabase.co")) &&
      Boolean(request.cookies.get("dd_admin_session"));
    if (!hasVerifiedSupabaseUser && !hasOfflineAdminFallback) {
      return attachCsp(NextResponse.redirect(new URL("/login", request.url)), cspHeader);
    }
    return attachCsp(response, cspHeader);
  }

  if (isStaffRoute) {
    if (!hasValidStaffCookie && !hasVerifiedSupabaseUser) {
      return attachCsp(NextResponse.redirect(new URL("/staff/login", request.url)), cspHeader);
    }
    return attachCsp(response, cspHeader);
  }

  return attachCsp(response, cspHeader);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
