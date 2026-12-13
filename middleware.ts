import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect admin, dashboard, and staff routes (except login pages)
  const isProtectedPath =
    (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) ||
    pathname.startsWith('/dashboard') ||
    (pathname.startsWith('/staff') && !pathname.startsWith('/staff/login'));

  if (isProtectedPath) {
    const sessionCookie = request.cookies.get('dd_staff_session');

    if (!sessionCookie) {
      // Redirect to login if not authenticated
      const loginUrl = pathname.startsWith('/admin') ? '/admin/login' : '/staff/login';
      return NextResponse.redirect(new URL(loginUrl, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/staff/:path*'],
};