"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  FileText,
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
  },
  {
    icon: Landmark,
    title: "Portal Advance Wallets",
    summary: "Track live running balances across e-District, CSC Digital Seva, PAN, and BBPS utility portals.",
    points: ["Auto-deducts govt fees on invoice creation", "Low-balance threshold alerts", "One-click wallet top-up ledger"],
  },
  {
    icon: Printer,
    title: "58mm & 80mm Thermal POS",
    summary: "Browser-native receipt printing compatible with TVS, Epson, NGX, Everycom, and Bluetooth printers.",
    points: ["58mm, 80mm, and A4/A5 slip formats", "Zero proprietary driver setup", "Custom center header & GSTIN"],
  },
  {
    icon: Users,
    title: "Staff PINs & Shift Drawer",
    summary: "Give counter operators a dedicated /staff desk secured by 4–6 digit PINs without exposing owner profits.",
    points: ["Role-based permissions (RBAC)", "Opening & closing cash drawer count", "Queue token issuance & reception desk"],
  },
  {
    icon: CreditCard,
    title: "Customer Khata & Credit",
    summary: "Record unpaid or partial balances for repeat citizens and local businesses with one-click settlement.",
    points: ["Per-customer outstanding ledger", "WhatsApp payment reminder links", "Full settlement history"],
  },
  {
    icon: ShieldCheck,
    title: "Offline-First Reliability",
    summary: "Keep billing even when shop broadband drops; transactions stay cached locally and sync back to cloud.",
    points: ["LocalStorage fallback for counter POS", "Multi-tenant Supabase isolation", "Direct UPI subscription with 0% gateway fee"],
  },
];

export default function FeaturesPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Platform Capabilities
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for Citizen Service Center Workflows
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Every module in DenBooks is structured around high-volume counter billing, portal advance tracking, and daily drawer reconciliation.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/simulator"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Try Profit Simulator
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white transition"
            >
              <span>Start Free Trial</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                    <Icon size={18} />
                  </div>
                  <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {mod.summary}
                  </p>
                </div>

                <ul className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-700 dark:text-slate-300">
                  {mod.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              <Banknote size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Want to test the full dashboard without creating an account?
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Launch our interactive sandbox with sample wallets and thermal receipts.
              </p>
            </div>
          </div>
          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition shrink-0"
          >
            <FileText size={14} />
            <span>Open Live Sandbox</span>
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
