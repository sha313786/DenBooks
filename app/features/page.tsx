"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Landmark,
  Printer,
  Receipt,
  ShieldCheck,
  Users,
} from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

const CORE_MODULES = [
  {
    icon: Receipt,
    title: "Fee-Isolated Daybook",
    summary: "Separate government portal pass-through fees from your shop service charge on every single bill.",
    points: ["Automatic net shop revenue & profit", "Split Cash / UPI / Credit payment modes", "Instant CSV export & print slips"],
    iconBg: "from-[#6d4aff] to-[#4f46e5]",
    cardTint: "from-white to-[#f6f3ff] dark:from-[#111736] dark:to-[#171d45]",
    dotColor: "bg-[#5b3ff5]",
  },
  {
    icon: Landmark,
    title: "Portal Advance Wallets",
    summary: "Track live running balances across e-District, CSC Digital Seva, PAN, and BBPS utility portals.",
    points: ["Auto-deducts govt fees on invoice creation", "Low-balance threshold alerts", "One-click wallet top-up ledger"],
    iconBg: "from-[#2f80ff] to-[#1e5eff]",
    cardTint: "from-white to-[#f1f6ff] dark:from-[#111736] dark:to-[#11224a]",
    dotColor: "bg-[#2f6bff]",
  },
  {
    icon: Printer,
    title: "58mm & 80mm Thermal POS",
    summary: "Browser-native receipt printing compatible with TVS, Epson, NGX, Everycom, and Bluetooth printers.",
    points: ["58mm, 80mm, and A4/A5 slip formats", "Zero proprietary driver setup", "Custom center header & GSTIN"],
    iconBg: "from-[#16a34a] to-[#059669]",
    cardTint: "from-white to-[#eefcf6] dark:from-[#111736] dark:to-[#0f2b2e]",
    dotColor: "bg-emerald-500",
  },
  {
    icon: Users,
    title: "Staff PINs & Shift Drawer",
    summary: "Give counter operators a dedicated /staff desk secured by 4–6 digit PINs without exposing owner profits.",
    points: ["Role-based permissions (RBAC)", "Opening & closing cash drawer count", "Queue token issuance & reception desk"],
    iconBg: "from-[#f59e0b] to-[#f97316]",
    cardTint: "from-white to-[#fff8ec] dark:from-[#111736] dark:to-[#2b2024]",
    dotColor: "bg-amber-500",
  },
  {
    icon: CreditCard,
    title: "Customer Khata & Credit",
    summary: "Record unpaid or partial balances for repeat citizens and local businesses with one-click settlement.",
    points: ["Per-customer outstanding ledger", "WhatsApp payment reminder links", "Full settlement history"],
    iconBg: "from-[#06b6d4] to-[#0284c7]",
    cardTint: "from-white to-[#ecfeff] dark:from-[#111736] dark:to-[#0e2636]",
    dotColor: "bg-sky-500",
  },
  {
    icon: ShieldCheck,
    title: "Instant Cloud & Security",
    summary: "Keep billing reliably with Supabase cloud sync, strict tenant isolation, and instant Razorpay billing.",
    points: ["Multi-tenant Supabase isolation", "Hashed staff PINs & signed sessions", "Instant Razorpay plan activation"],
    iconBg: "from-[#7c3aed] to-[#db2777]",
    cardTint: "from-white to-[#fdf2f8] dark:from-[#111736] dark:to-[#26163a]",
    dotColor: "bg-violet-500",
  },
];

export default function FeaturesPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 lg:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
              Platform Capabilities
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Built for Citizen Service Center Workflows
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Every module in DenBooks is structured around high-volume counter billing, portal advance tracking, and daily drawer reconciliation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/simulator"
              className="rounded-full border border-slate-300 dark:border-indigo-700/70 bg-white dark:bg-indigo-950/60 px-4 py-2.5 text-xs font-bold text-slate-800 dark:text-white hover:border-indigo-400 transition shadow-2xs"
            >
              Try Profit Simulator
            </Link>
            <Link
              href="/signup"
              className="keep-gradient inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] hover:brightness-110 px-5 py-2.5 text-xs font-bold text-white keep-white shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition"
            >
              <span className="text-white keep-white">Start Free Trial</span>
              <ArrowRight size={14} className="text-white keep-white" />
            </Link>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className={`keep-gradient rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-gradient-to-br ${mod.cardTint} p-6 flex flex-col justify-between gap-5 shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 transition`}
              >
                <div>
                  <div
                    className={`keep-gradient inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${mod.iconBg} text-white keep-white shadow-md`}
                  >
                    <Icon size={19} className="text-white keep-white" />
                  </div>
                  <h2 className="mt-4 text-base font-extrabold text-slate-950 dark:text-white">
                    {mod.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {mod.summary}
                  </p>
                </div>

                <ul className="space-y-2 border-t border-slate-900/10 dark:border-white/10 pt-4 text-xs text-slate-700 dark:text-slate-200 font-medium">
                  {mod.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className={`mt-1.5 h-1.5 w-1.5 rounded-full ${mod.dotColor} shrink-0`} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </MarketingShell>
  );
}
