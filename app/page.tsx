"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  Landmark,
  Play,
  Printer,
  Receipt,
  Sliders,
  Users,
} from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

type PreviewTab = "daybook" | "wallets" | "pos" | "drawer";

const SERVICES = [
  { id: "passport", name: "Fresh Passport", total: 1750, govt: 1500, profit: 250, wallet: "Passport Seva" },
  { id: "edistrict", name: "Income Certificate", total: 150, govt: 50, profit: 100, wallet: "e-District" },
  { id: "sarathi", name: "DL Renewal", total: 950, govt: 750, profit: 200, wallet: "Parivahan" },
  { id: "bbps", name: "Electricity Bill", total: 2130, govt: 2100, profit: 30, wallet: "CSC BBPS" },
] as const;

const DIRECTORY = [
  {
    href: "/features",
    icon: Landmark,
    tag: "6 Core Modules",
    title: "Platform Features",
    desc: "Portal advance wallets, fee-isolated daybook, 58mm/80mm thermal POS, and role-based staff PINs.",
  },
  {
    href: "/simulator",
    icon: Sliders,
    tag: "Live Calculator",
    title: "Profit Split Simulator",
    desc: "Enter any custom service fee & govt deduction to preview profit margins and thermal slips.",
  },
  {
    href: "/pricing",
    icon: CreditCard,
    tag: "From ₹199/mo",
    title: "Plans & Direct UPI",
    desc: "Monthly and annual plans with 0% gateway markup and instant 24-hour UTR grace activation.",
  },
  {
    href: "/faq",
    icon: HelpCircle,
    tag: "Answers",
    title: "FAQ & Setup Guide",
    desc: "Thermal printer support, offline-first sync, staff desk isolation, and billing answers.",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("daybook");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = SERVICES[selectedIdx];

  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 lg:py-14 space-y-10">
        {/* Top Hero + Interactive App Window */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Built for CSC, Akshaya &amp; Cyber Cafés</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white leading-[1.1]">
              Know your{" "}
              <span className="text-emerald-600 dark:text-emerald-400">real shop profit</span>{" "}
              on every bill.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Generic billing apps mix government portal fees with your income. DenBooks isolates pass-through fees, tracks advance wallets, and reconciles shift drawers in real time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white transition shadow-sm"
              >
                <span>Start 14-Day Free Trial</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-2xs"
              >
                <Play size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span>Live Sandbox</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                No card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                58mm / 80mm POS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                0% UPI gateway fee
              </span>
            </div>
          </div>

          {/* Interactive Workspace Frame */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg shadow-slate-200/50 dark:shadow-black/30 overflow-hidden">
              {/* Window Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <span className="ml-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    denbooks.in/dashboard
                  </span>
                </div>

                {/* Live Interactive Module Switcher */}
                <div className="flex items-center gap-1 rounded-lg bg-slate-200/60 dark:bg-slate-800 p-0.5 text-[11px] font-semibold">
                  {(
                    [
                      { id: "daybook", label: "Daybook", icon: Receipt },
                      { id: "wallets", label: "Wallets", icon: Landmark },
                      { id: "pos", label: "Thermal POS", icon: Printer },
                      { id: "drawer", label: "Staff Drawer", icon: Users },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${
                          active
                            ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <Icon size={12} />
                        <span className="hidden sm:inline">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Preview Body */}
              <div className="p-5 space-y-4">
                {activeTab === "daybook" && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Click a service to inspect live fee split:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SERVICES.map((s, i) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSelectedIdx(i)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                              selectedIdx === i
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                            }`}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Collected</p>
                        <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                          ₹{current.total.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Govt Fee</p>
                        <p className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                          −₹{current.govt.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-3.5">
                        <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          Shop Profit
                        </p>
                        <p className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                          ₹{current.profit.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/50 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
                      <span>Auto-deducted from <strong>{current.wallet}</strong></span>
                      <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {Math.round((current.profit / current.total) * 100)}% margin
                      </span>
                    </div>
                  </>
                )}

                {activeTab === "wallets" && (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: "e-District Portal", bal: 14250, min: 2000, low: false },
                      { name: "CSC Digital Seva", bal: 8400, min: 2000, low: false },
                      { name: "Parivahan Sarathi", bal: 1150, min: 1500, low: true },
                      { name: "BBPS Utility", bal: 6900, min: 1000, low: false },
                    ].map((w) => (
                      <div
                        key={w.name}
                        className={`rounded-xl border p-3.5 ${
                          w.low
                            ? "border-amber-300 dark:border-amber-700/60 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {w.name}
                          </span>
                          {w.low && (
                            <span className="rounded bg-amber-100 dark:bg-amber-900/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                              Low
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                          ₹ {w.bal.toLocaleString("en-IN")}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500">Min alert: ₹{w.min}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "pos" && (
                  <div className="mx-auto max-w-xs rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs space-y-2">
                    <div className="text-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-2">
                      <p className="font-bold">DIGITAL DEN AKSHAYA</p>
                      <p className="text-[10px] text-slate-500">80mm Thermal Slip · #INV-1042</p>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span>{current.name}</span>
                      <span>₹{current.total}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Govt Fee ({current.wallet})</span>
                      <span>₹{current.govt}</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-slate-300 dark:border-slate-700 pt-1.5 font-bold">
                      <span>PAID (UPI)</span>
                      <span>₹{current.total}.00</span>
                    </div>
                  </div>
                )}

                {activeTab === "drawer" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                        <span className="text-slate-500">Opening Cash</span>
                        <p className="mt-1 font-mono text-base font-bold">₹ 2,000</p>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                        <span className="text-slate-500">Cash Sales</span>
                        <p className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                          +₹ 4,950
                        </p>
                      </div>
                      <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 p-3">
                        <span className="text-indigo-700 dark:text-indigo-300">Expected Drawer</span>
                        <p className="mt-1 font-mono text-base font-bold text-indigo-700 dark:text-indigo-300">
                          ₹ 6,950
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Operators close their shift with physical note counts at <code className="font-mono">/staff/drawer</code> without seeing owner profit margins.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bento Directory Cards to Dedicated Pages */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-200/80 dark:border-slate-800/80 pt-8">
          {DIRECTORY.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                      <Icon size={16} />
                    </div>
                    <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      {card.tag}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {card.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {card.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Open page</span>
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
