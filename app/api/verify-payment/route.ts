import crypto from "crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseRouteClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function getAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function POST(req: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: "Razorpay secret key is not configured on the server." },
        { status: 500, headers: NO_STORE }
      );
    }

    const authClient = await createSupabaseRouteClient();
    const {
      data: { user },
      error: authErr,
    } = await authClient.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please sign in to verify payment." },
        { status: 401, headers: NO_STORE }
      );
    }

    const body = await req.json().catch(() => ({}));
    const orderId = typeof body?.razorpay_order_id === "string" ? body.razorpay_order_id.trim() : "";
    const paymentId = typeof body?.razorpay_payment_id === "string" ? body.razorpay_payment_id.trim() : "";
    const signature = typeof body?.razorpay_signature === "string" ? body.razorpay_signature.trim() : "";

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required payment fields (razorpay_order_id, razorpay_payment_id, razorpay_signature).",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // HMAC-SHA256(order_id + "|" + payment_id, RAZORPAY_KEY_SECRET)
    const generatedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(generatedSignature, "hex");
    const receivedBuf = Buffer.from(signature, "hex");

    const isValid =
      expectedBuf.length === receivedBuf.length &&
      expectedBuf.length > 0 &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Payment signature verification failed. Payment not marked as paid." },
        { status: 400, headers: NO_STORE }
      );
    }

    // Verify authoritative order details from Razorpay (prevents plan/amount tampering & cross-user replay)
    const keyId = process.env.RAZORPAY_KEY_ID;
    let plan = "pro";
    let billingCycle: "monthly" | "annual" = "annual";
    let paidAmount = 0;

    if (keyId) {
      try {
        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const order: any = await razorpay.orders.fetch(orderId);
        const notes = order?.notes || {};

        if (notes.user_id && notes.user_id !== user.id) {
          return NextResponse.json(
            { success: false, error: "Payment order does not belong to this account." },
            { status: 403, headers: NO_STORE }
          );
        }

        const notePlan = typeof notes.plan === "string" ? notes.plan.trim().toLowerCase() : "";
        if (["single", "starter", "pro", "multi", "monthly", "yearly"].includes(notePlan)) {
          plan = notePlan === "starter" ? "single" : notePlan;
        }
        billingCycle = notes.billing_cycle === "monthly" ? "monthly" : "annual";
        paidAmount = Number(order?.amount || 0) / 100;
      } catch (err: any) {
        console.error("Failed to fetch Razorpay order:", err?.message || err);
        return NextResponse.json(
          { success: false, error: "Unable to verify payment order with Razorpay." },
          { status: 502, headers: NO_STORE }
        );
      }
    } else {
      const planRaw = typeof body?.plan === "string" ? body.plan.trim().toLowerCase() : "pro";
      plan = ["single", "pro", "multi", "monthly", "yearly"].includes(planRaw) ? planRaw : "pro";
      billingCycle = body?.billingCycle === "monthly" ? "monthly" : "annual";
      paidAmount = Number(body?.amount) || 0;
    }

    const addDays = billingCycle === "annual" ? 365 : 30;

    let updatedTenant: any = null;
    const adminClient = getAdminClient();

    if (adminClient) {
      // Replay protection: block reusing the same Razorpay payment_id to extend expiry repeatedly
      const { data: existingPayment } = await adminClient
        .from("payment_submissions")
        .select("id")
        .or(`id.eq.rzp_${paymentId},utr_number.eq.${paymentId}`)
        .limit(1)
        .maybeSingle();

      if (existingPayment) {
        return NextResponse.json(
          { success: false, error: "This payment has already been processed." },
          { status: 409, headers: NO_STORE }
        );
      }

      // Look up tenant by owner_email first, then by user.id
      let tenant: any = null;
      if (user.email) {
        const { data } = await adminClient
          .from("tenants")
          .select("id, shop_name, owner_name, owner_phone, subscription_expires_at")
          .ilike("owner_email", user.email)
          .limit(1)
          .maybeSingle();
        tenant = data;
      }
      if (!tenant) {
        const { data } = await adminClient
          .from("tenants")
          .select("id, shop_name, owner_name, owner_phone, subscription_expires_at")
          .eq("id", user.id)
          .maybeSingle();
        tenant = data;
      }

      if (tenant) {
        const now = Date.now();
        const currentExpiry = tenant.subscription_expires_at
          ? new Date(tenant.subscription_expires_at).getTime()
          : 0;
        const baseTime = Number.isFinite(currentExpiry) && currentExpiry > now ? currentExpiry : now;
        const newExpiryIso = new Date(baseTime + addDays * 24 * 60 * 60 * 1000).toISOString();

        const { data: saved } = await adminClient
          .from("tenants")
          .update({
            plan,
            subscription_plan: plan,
            subscription_tier: plan,
            status: "active",
            subscription_status: "ACTIVE",
            subscription_expires_at: newExpiryIso,
            is_locked: false,
            lock_reason: null,
            last_payment_utr: paymentId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", tenant.id)
          .select("*")
          .maybeSingle();

        updatedTenant = saved;

        // Best-effort log into payment_submissions (non-blocking if schema differs)
        try {
          const invoiceNum = `INV-DB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
          await adminClient.from("payment_submissions").insert({
            id: `rzp_${paymentId}`,
            tenant_id: tenant.id,
            shop_name: tenant.shop_name || "",
            owner_name: tenant.owner_name || "",
            owner_phone: tenant.owner_phone || "",
            plan,
            amount: paidAmount,
            utr_number: paymentId,
            status: "approved",
            notes: `Razorpay Order ${orderId} (${billingCycle})`,
            invoice_number: invoiceNum,
            created_at: new Date().toISOString(),
            approved_at: new Date().toISOString(),
          });
        } catch {}
      }
    }

    return NextResponse.json(
      {
        success: true,
        payment_id: paymentId,
        order_id: orderId,
        days_added: addDays,
        tenant: updatedTenant,
        message: `Payment verified! Your ${plan} plan is now active for +${addDays} days.`,
      },
      { status: 200, headers: NO_STORE }
    );
  } catch (err: any) {
    console.error("Razorpay verify-payment error:", err?.message || err);
    return NextResponse.json(
      { success: false, error: err?.message || "Server error verifying payment." },
      { status: 500, headers: NO_STORE }
    );
  }
}
