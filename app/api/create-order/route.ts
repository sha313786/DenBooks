import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createSupabaseRouteClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server." },
        { status: 500, headers: NO_STORE }
      );
    }

    // Require authenticated user
    const authClient = await createSupabaseRouteClient();
    const {
      data: { user },
      error: authErr,
    } = await authClient.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to continue." },
        { status: 401, headers: NO_STORE }
      );
    }

    const body = await req.json().catch(() => ({}));
    const currency =
      typeof body?.currency === "string" && body.currency.trim()
        ? body.currency.trim().toUpperCase()
        : "INR";
    const receipt =
      typeof body?.receipt === "string" && body.receipt.trim()
        ? body.receipt.trim().slice(0, 40)
        : `db_${Date.now()}`;

    // Authoritative server-side plan pricing (prevents client-side amount tampering)
    const planPricesInr: Record<string, { monthly: number; annual: number }> = {
      single: { monthly: 199, annual: 1499 },
      starter: { monthly: 199, annual: 1499 },
      pro: { monthly: 349, annual: 2499 },
      multi: { monthly: 699, annual: 4999 },
    };

    const planKey =
      typeof body?.plan === "string" ? body.plan.trim().toLowerCase() : "";
    const billingCycle =
      body?.billingCycle === "monthly" ? "monthly" : "annual";

    let amount: number;
    if (planKey && planPricesInr[planKey]) {
      amount = planPricesInr[planKey][billingCycle] * 100;
    } else {
      return NextResponse.json(
        { error: "Invalid subscription plan selected." },
        { status: 400, headers: NO_STORE }
      );
    }

    if (!Number.isFinite(amount) || amount < 100) {
      return NextResponse.json(
        { error: "Invalid amount. Minimum order amount is 100 paise (₹1)." },
        { status: 400, headers: NO_STORE }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const notes: Record<string, string> = {
      user_id: user.id,
      email: user.email || "",
    };
    if (typeof body?.plan === "string") notes.plan = body.plan.slice(0, 32);
    if (typeof body?.billingCycle === "string") {
      notes.billing_cycle = body.billingCycle.slice(0, 16);
    }
    if (typeof body?.tenantId === "string") notes.tenant_id = body.tenantId.slice(0, 64);

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
      notes,
    });

    return NextResponse.json(
      {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: keyId,
      },
      { status: 200, headers: NO_STORE }
    );
  } catch (err: any) {
    const statusCode = Number(err?.statusCode || err?.error?.code);
    if (statusCode === 401) {
      return NextResponse.json(
        { error: "Razorpay authentication failed. Check server API credentials." },
        { status: 401, headers: NO_STORE }
      );
    }

    console.error("Razorpay create-order error:", err?.error || err?.message || err);
    return NextResponse.json(
      {
        error:
          err?.error?.description ||
          err?.message ||
          "Failed to create Razorpay payment order.",
      },
      { status: 500, headers: NO_STORE }
    );
  }
}
