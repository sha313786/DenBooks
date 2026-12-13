import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect admin, dashboard, and staff routes (except login pages)
  const isAdminPath = pathname.startsWith('/admin') && !pathname.startsWith('/admin/login');
  const isDashboardPath = pathname.startsWith('/dashboard');
  const isStaffPath = pathname.startsWith('/staff') && !pathname.startsWith('/staff/login');

  if (isAdminPath || isDashboardPath || isStaffPath) {
    const hasStaffSession = Boolean(request.cookies.get('dd_staff_session'));
    const hasAdminSession = Boolean(request.cookies.get('dd_admin_session'));
    const hasSupabaseSession = request.cookies
      .getAll()
      .some((c) => c.name.startsWith('sb-') && c.name.includes('-auth-token') && Boolean(c.value));

    const isAuthenticated = isStaffPath
      ? hasStaffSession || hasSupabaseSession
      : hasSupabaseSession || hasAdminSession || hasStaffSession;

    if (!isAuthenticated) {
      const loginUrl = isAdminPath ? '/admin/login' : isDashboardPath ? '/login' : '/staff/login';
      return NextResponse.redirect(new URL(loginUrl, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/staff/:path*'],
};