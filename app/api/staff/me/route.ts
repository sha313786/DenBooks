import { NextRequest, NextResponse } from "next/server";
import { STAFF_SESSION_COOKIE, verifyStaffSession } from "@/lib/staff-session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const rawCookie = req.cookies.get(STAFF_SESSION_COOKIE)?.value;
  const verified = await verifyStaffSession(rawCookie);
  if (!verified) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
  return NextResponse.json(
    {
      authenticated: true,
      session: {
        employeeId: verified.employeeId,
        employeeName: verified.employeeName,
        role: verified.role,
        token: verified.token,
      },
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
