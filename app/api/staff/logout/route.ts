import { NextResponse } from "next/server";
import { STAFF_SESSION_COOKIE, getStaffCookieOptions } from "@/lib/staff-session";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(STAFF_SESSION_COOKIE, "", getStaffCookieOptions(0));
  res.cookies.set("dd_admin_session", "", getStaffCookieOptions(0));
  return res;
}
