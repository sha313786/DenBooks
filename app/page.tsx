"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  Landmark,
  Play,
  Sliders,
} from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

const EXPLORE_PAGES = [
  {
    href: "/features",
    icon: Landmark,
    title: "Platform Features",
    desc: "Portal advance wallets, fee-isolated daybook, 58mm/80mm thermal POS, and staff PINs.",
  },
  {
    href: "/simulator",
    icon: Sliders,
    title: "Profit Split Simulator",
    desc: "Test how passport, e-District, and BBPS bills split govt fees from real shop profit.",
  },
  {
    href: "/pricing",
    icon: CreditCard,
    title: "Plans & Direct UPI",
    desc: "Transparent monthly and annual pricing starting at ₹199/mo with 0% gateway fee.",
  },
  {
    href: "/faq",
    icon: HelpCircle,
    title: "FAQ & Setup Guide",
    desc: "Printer compatibility, offline fallback, staff roles, and UTR verification answers.",
  },
];

export default function LandingPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 lg:py-16 space-y-12">
        {/* Focused Split Hero */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Operating Suite for CSC Digital Seva, Akshaya Centres &amp; Cyber Cafés
            </p>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Separate Government Wallet Fees from{" "}
              <span className="text-emerald-600 dark:text-emerald-400">Real Shop Profit.</span>
            </h1>

            <p className="max-w-xl text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Stop mixing portal pass-through fees with daily shop earnings. DenBooks tracks e-District &amp; CSC advance wallets, prints 58mm/80mm thermal receipts, and balances shift drawers automatically.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition shadow-xs"
              >
                <span>Start 14-Day Free Trial</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                <Play size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>Explore Live Sandbox</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                58mm &amp; 80mm thermal ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                Direct UPI · 0% gateway fee
              </span>
            </div>
          </div>

          {/* Right: Clean Transaction Split Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Automatic Fee Isolation
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    Fresh Passport Application
                  </p>
                </div>
                <Link
                  href="/simulator"
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Open Simulator →
                </Link>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                  <span className="text-slate-600 dark:text-slate-300">Customer Paid</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">₹ 1,750</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                  <div>
                    <span className="text-slate-600 dark:text-slate-300 block">Govt / Portal Fee</span>
                    <span className="text-[11px] text-slate-400">Deducted from Passport Seva Wallet</span>
                  </div>
                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">− ₹ 1,500</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-3">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                    Net Shop Revenue
                  </span>
                  <span className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
                    ₹ 250
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Section Directory (Replaces long scrolling sections) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-200 dark:border-slate-800 pt-8">
          {EXPLORE_PAGES.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 transition shadow-2xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                    <Icon size={16} />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {card.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {card.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>View page</span>
                  <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </MarketingShell>
  );
}
