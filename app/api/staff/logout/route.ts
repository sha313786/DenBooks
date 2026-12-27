import { NextRequest, NextResponse } from "next/server";
import { STAFF_SESSION_COOKIE, getStaffCookieOptions } from "@/lib/staff-session";

export async function POST(req: NextRequest) {
  const res = NextResponse.json(
    { success: true },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
  res.cookies.set(STAFF_SESSION_COOKIE, "", getStaffCookieOptions(0));
  res.cookies.set("dd_admin_session", "", getStaffCookieOptions(0));
  // Clear any Supabase auth cookies so middleware won't bounce /staff/login back to /staff
  for (const cookie of req.cookies.getAll()) {
    if (cookie.name.startsWith("sb-")) {
      res.cookies.set(cookie.name, "", {
        path: "/",
        maxAge: 0,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }
  }
  return res;
}
