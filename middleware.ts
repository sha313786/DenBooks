import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { isAdminEmail } from "@/lib/admin-auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthEntryRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/admin/login" ||
    pathname === "/staff/login";

  const isAdminRoute =
    pathname.startsWith("/admin") &&
    !pathname.startsWith("/admin/login") &&
    !pathname.startsWith("/admin/super");
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isStaffRoute = pathname.startsWith("/staff") && !pathname.startsWith("/staff/login");

  if (!isAuthEntryRoute && !isAdminRoute && !isDashboardRoute && !isStaffRoute) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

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
          response = NextResponse.next({ request });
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

  // Validate staff session structure if present
  let hasValidStaffCookie = false;
  const rawStaffCookie = request.cookies.get("dd_staff_session")?.value;
  if (rawStaffCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(rawStaffCookie));
      hasValidStaffCookie = Boolean(parsed?.employeeId && parsed?.token);
    } catch {
      hasValidStaffCookie = false;
    }
  }

  // Auto-open dashboard when opening /, /login, /admin/login, or /staff/login while already logged in
  if (isAuthEntryRoute) {
    if (hasVerifiedSupabaseUser) {
      const target = isAdminEmail(verifiedUserEmail) ? "/admin/super" : "/dashboard";
      return NextResponse.redirect(new URL(target, request.url));
    }
    if (hasValidStaffCookie && (pathname === "/" || pathname === "/staff/login")) {
      return NextResponse.redirect(new URL("/staff", request.url));
    }
    return response;
  }

  if (isAdminRoute) {
    if (!hasVerifiedSupabaseUser || !isAdminEmail(verifiedUserEmail)) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return response;
  }

  if (isDashboardRoute) {
    const hasOfflineAdminFallback =
      (!supabaseUrl || supabaseUrl.includes("placeholder.supabase.co")) &&
      Boolean(request.cookies.get("dd_admin_session"));
    if (!hasVerifiedSupabaseUser && !hasOfflineAdminFallback) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return response;
  }

  if (isStaffRoute) {
    if (!hasValidStaffCookie && !hasVerifiedSupabaseUser) {
      return NextResponse.redirect(new URL("/staff/login", request.url));
    }
    return response;
  }

  return response;
}

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/dashboard/:path*", "/staff/:path*"],
};
