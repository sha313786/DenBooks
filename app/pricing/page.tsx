"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

const PLANS = [
  {
    name: "Single Counter",
    desc: "For solo operators & small cyber cafés",
    monthly: 199,
    annual: 1499,
    featured: false,
    cardTint: "from-white to-[#f0f7ff] border-blue-200/90 dark:from-[#111736] dark:to-[#0f1d3a] dark:border-indigo-900/60",
    checkColor: "text-blue-600 dark:text-sky-400",
    features: [
      "1 Owner + 1 Staff PIN Login",
      "Multi-item Billing & Daybook",
      "Pass-through Govt Fee Isolation",
      "58mm & 80mm Thermal Receipts",
      "Customer Khata (Credit Tracker)",
      "Up to 4 Portal / Bank Wallets",
    ],
  },
  {
    name: "Pro Center",
    desc: "For busy Akshaya & CSC Digital Seva centres",
    monthly: 349,
    annual: 2499,
    featured: true,
    cardTint: "from-[#ecfdf5] to-[#dcfce7] border-emerald-400 ring-2 ring-emerald-500/20 dark:from-[#0f2d28] dark:to-[#0b201d] dark:border-emerald-400",
    checkColor: "text-emerald-600 dark:text-emerald-400",
    features: [
      "Everything in Single Counter",
      "Up to 5 Staff PIN Logins",
      "Unlimited Portal & Bank Wallets",
      "Wallet Ledger & Reverse History",
      "Cloud-synced Opening Balance",
      "Queue Tokens & Front Desk Plugins",
      "WhatsApp EOD & Khata Reminders",
      "CSV / Excel Daybook Export",
    ],
  },
  {
    name: "Multi-Branch",
    desc: "For multi-desk or multi-center owners",
    monthly: 699,
    annual: 4999,
    featured: false,
    cardTint: "from-white to-[#f5f3ff] border-violet-200/90 dark:from-[#111736] dark:to-[#181336] dark:border-indigo-900/60",
    checkColor: "text-violet-600 dark:text-violet-400",
    features: [
      "Everything in Pro Center",
      "Unlimited Staff Operators",
      "Role-Based Permissions (RBAC)",
      "Custom Center Branding & Receipts",
      "Up to 5 Branch Locations",
      "Priority WhatsApp Onboarding",
    ],
  },
];

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 lg:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-8">
          <div className="space-y-2.5">
            <span className="inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
              Pricing Plans
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Simple, Transparent Pricing
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Every plan starts with a 14-day free trial. Activate instantly via Razorpay (UPI, Cards, NetBanking).
            </p>
          </div>

          <div className="inline-flex rounded-full border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-[#111736] p-1 self-start shadow-xs">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`keep-gradient rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <span className={billingCycle === "monthly" ? "text-white keep-white" : ""}>Monthly</span>
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`keep-gradient rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                billingCycle === "annual"
                  ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <span className={billingCycle === "annual" ? "text-white keep-white" : ""}>Annual (Save up to 40%)</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = billingCycle === "monthly" ? plan.monthly : plan.annual;
            const period = billingCycle === "monthly" ? "/month" : "/year";
            return (
              <div
                key={plan.name}
                className={`keep-gradient relative rounded-3xl border bg-gradient-to-b ${plan.cardTint} p-6 flex flex-col justify-between shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 transition`}
              >
                {plan.featured && (
                  <span className="keep-gradient absolute -top-3 left-6 rounded-full bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white keep-white shadow-sm">
                    Most Popular
                  </span>
                )}
                <div>
                  <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{plan.desc}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-extrabold text-slate-950 dark:text-white">
                      ₹{price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{period}</span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Incl. gateway fee &amp; GST
                  </p>

                  <ul className="mt-6 space-y-2.5 text-xs text-slate-700 dark:text-slate-200 font-medium border-t border-slate-900/10 dark:border-white/10 pt-5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check size={14} className={`${plan.checkColor} shrink-0`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className={`keep-gradient mt-7 block w-full rounded-full py-2.5 text-center text-xs font-bold transition ${
                    plan.featured
                      ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-[0_8px_20px_rgba(79,70,229,0.28)] hover:brightness-110"
                      : "border border-slate-300 dark:border-indigo-700 bg-white dark:bg-indigo-950/60 text-slate-900 dark:text-white hover:border-indigo-400"
                  }`}
                >
                  <span className={plan.featured ? "text-white keep-white" : ""}>
                    Start 14-Day Free Trial
                  </span>
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-5 flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300 shadow-sm">
          <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Already have a center account?{" "}
            <Link href="/dashboard/subscription" className="font-bold text-[#5b3ff5] dark:text-indigo-300 underline">
              Renew or upgrade instantly with Razorpay
            </Link>
            .
          </span>
        </div>
      </section>
    </MarketingShell>
  );
}
