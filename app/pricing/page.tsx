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
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Pricing Plans
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Simple, Transparent Pricing
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
              Every plan starts with a 14-day free trial. Direct UPI payments carry 0% gateway markup.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-1 self-start">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                billingCycle === "annual"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              Annual (Save ~37%)
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = billingCycle === "monthly" ? plan.monthly : plan.annual;
            const period = billingCycle === "monthly" ? "/month" : "/year";
            return (
              <div
                key={plan.name}
                className={`rounded-xl border p-6 flex flex-col justify-between bg-white dark:bg-zinc-900 shadow-2xs ${
                  plan.featured
                    ? "border-indigo-600 dark:border-indigo-500 ring-1 ring-indigo-600/20"
                    : "border-slate-200 dark:border-zinc-800"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {plan.name}
                    </h2>
                    {plan.featured && (
                      <span className="rounded-md bg-indigo-50 dark:bg-zinc-800 border border-indigo-200 dark:border-zinc-700 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{plan.desc}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
                      ₹{price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">{period}</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-xs text-slate-700 dark:text-zinc-300">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className={`mt-7 block w-full rounded-lg py-2.5 text-center text-xs font-semibold transition ${
                    plan.featured
                      ? "bg-indigo-600 hover:bg-indigo-700 !text-white"
                      : "border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700"
                  }`}
                >
                  Start 14-Day Free Trial
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-center gap-3 text-xs text-slate-600 dark:text-zinc-300">
          <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Already have a center account?{" "}
            <Link href="/subscription" className="font-semibold text-indigo-600 dark:text-indigo-400 underline">
              Renew or submit UTR here
            </Link>
            .
          </span>
        </div>
      </section>
    </MarketingShell>
  );
}
