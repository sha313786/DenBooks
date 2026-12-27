"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  IndianRupee,
  Info,
  Landmark,
  MinusCircle,
  Play,
  Printer,
  Receipt,
  Settings,
  Sliders,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

type PreviewTab = "daybook" | "wallets" | "pos" | "drawer";

const SERVICES = [
  { id: "passport", name: "Passport", full: "Fresh Passport", total: 1750, govt: 1500, profit: 250, wallet: "Passport Seva" },
  { id: "edistrict", name: "Certificate", full: "Income Certificate", total: 150, govt: 50, profit: 100, wallet: "e-District" },
  { id: "sarathi", name: "DL Renewal", full: "DL Renewal", total: 950, govt: 750, profit: 200, wallet: "Parivahan" },
  { id: "bbps", name: "Bill Pay", full: "Electricity Bill", total: 2130, govt: 2100, profit: 30, wallet: "CSC BBPS" },
] as const;

const WALLETS = [
  { name: "e-District Portal", bal: 14250, min: 2000, low: false },
  { name: "CSC Digital Seva", bal: 8400, min: 2000, low: false },
  { name: "Parivahan Sarathi", bal: 1150, min: 1500, low: true },
  { name: "BBPS Utility", bal: 6900, min: 1000, low: false },
];

const DIRECTORY = [
  {
    href: "/features",
    icon: Wallet,
    title: "Platform Features",
    desc: "Portal advance wallets, fee-isolated daybook, 58mm/80mm thermal receipts, and staff PIN isolation.",
    iconBg: "bg-gradient-to-br from-[#6d4aff] to-[#4f46e5]",
    linkColor: "text-[#5b3ff5] dark:text-violet-300",
    cardTint: "from-white to-[#f6f3ff] dark:from-[#12183a] dark:to-[#171d45]",
    blobColor: "bg-[#6d4aff]/15 dark:bg-[#6d4aff]/20",
  },
  {
    href: "/simulator",
    icon: Sliders,
    title: "Profit Split Simulator",
    desc: "Test any service charge and government deduction to preview exact net margin and printed slips.",
    iconBg: "bg-gradient-to-br from-[#2f80ff] to-[#1e5eff]",
    linkColor: "text-[#2563eb] dark:text-sky-300",
    cardTint: "from-white to-[#f1f6ff] dark:from-[#12183a] dark:to-[#11224a]",
    blobColor: "bg-[#2f80ff]/15 dark:bg-[#2f80ff]/20",
  },
  {
    href: "/pricing",
    icon: ClipboardCheck,
    title: "Plans & Checkout",
    desc: "Simple monthly or annual pricing from ₹199/mo with instant Razorpay activation (UPI, cards, netbanking).",
    iconBg: "bg-gradient-to-br from-[#16a34a] to-[#059669]",
    linkColor: "text-[#059669] dark:text-emerald-300",
    cardTint: "from-white to-[#eefcf6] dark:from-[#12183a] dark:to-[#0f2b2e]",
    blobColor: "bg-[#10b981]/15 dark:bg-[#10b981]/20",
  },
  {
    href: "/faq",
    icon: Settings,
    title: "FAQ & Setup Guide",
    desc: "Thermal printer setup, multi-staff controls, data backup, and day-end cash reconciliation.",
    iconBg: "bg-gradient-to-br from-[#f59e0b] to-[#f97316]",
    linkColor: "text-[#d97706] dark:text-amber-300",
    cardTint: "from-white to-[#fff8ec] dark:from-[#12183a] dark:to-[#2b2024]",
    blobColor: "bg-[#f59e0b]/18 dark:bg-[#f59e0b]/20",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("daybook");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = SERVICES[selectedIdx];
  const marginPct = Math.round((current.profit / current.total) * 100);

  return (
    <MarketingShell>
      {/* Hero Section with Flowing Indigo/Blue Backdrop */}
      <section className="relative overflow-hidden">
        {/* Decorative abstract curves (light & dark adaptive) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="keep-gradient absolute -top-24 -right-28 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-[#5b3ff5]/30 via-[#2f6bff]/25 to-transparent blur-2xl dark:from-[#5b3ff5]/45 dark:via-[#2563eb]/35" />
          <div className="keep-gradient absolute top-12 right-[12%] h-[360px] w-[360px] rounded-full bg-gradient-to-tr from-[#38bdf8]/20 via-[#6366f1]/20 to-transparent blur-3xl dark:from-[#3b82f6]/30" />
          <div className="absolute -bottom-24 -left-24 h-[360px] w-[360px] rounded-full bg-[#818cf8]/15 blur-3xl dark:bg-[#4f46e5]/25" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Column: Hero Copy */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 dark:border-indigo-700/60 bg-white/85 dark:bg-indigo-950/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-indigo-900 dark:text-indigo-200 shadow-sm">
                <BarChart3 size={13} className="text-[#5b3ff5] dark:text-indigo-300" />
                <span>Accounting &amp; POS for CSC, Akshaya &amp; Cyber Cafés</span>
              </div>

              <h1 className="text-[2.45rem] sm:text-[3.35rem] font-extrabold tracking-[-0.035em] text-slate-950 dark:text-white leading-[1.06]">
                Know your real{" "}
                <span className="relative inline-block bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] bg-clip-text text-transparent pb-1">
                  profit
                  <svg
                    viewBox="0 0 140 12"
                    className="absolute -bottom-1.5 left-0 w-full h-3 text-[#5b3ff5]/65 dark:text-indigo-400/75"
                    fill="none"
                  >
                    <path
                      d="M2 9C40 2 98 2 138 7"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                on every bill.
              </h1>

              <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-md">
                Standard billing tools lump government portal fees into your sales. DenBooks separates pass-through fees, tracks prepaid portal wallets, and closes every shift drawer to the rupee.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/signup"
                  className="keep-gradient inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] hover:brightness-110 px-6 py-3 text-sm font-semibold text-white keep-white shadow-[0_10px_28px_rgba(79,70,229,0.35)] transition active:scale-[0.98]"
                >
                  <Zap size={15} className="fill-current text-white keep-white" />
                  <span className="text-white keep-white">Start 14-day free trial</span>
                  <ArrowRight size={15} className="text-white keep-white" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-indigo-700/80 bg-white/90 dark:bg-indigo-950/60 hover:bg-white dark:hover:bg-indigo-900/70 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-white shadow-sm transition"
                >
                  <Play size={13} className="fill-current text-[#5b3ff5] dark:text-indigo-300" />
                  <span>View pricing</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-[#5b3ff5] dark:text-indigo-400" />
                  UPI, Cards &amp; NetBanking
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-[#5b3ff5] dark:text-indigo-400" />
                  58mm / 80mm thermal POS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-[#5b3ff5] dark:text-indigo-400" />
                  Instant Razorpay activation
                </span>
              </div>
            </div>

            {/* Right Column: Floating White Interactive Ledger Card */}
            <div className="lg:col-span-7 min-w-0">
              <div className="relative rounded-3xl border border-white/90 dark:border-indigo-800/60 bg-white/95 dark:bg-[#111736]/95 p-4 sm:p-5 shadow-[0_24px_60px_rgba(37,43,104,0.16)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.48)] backdrop-blur-md">
                {/* Top Tab Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-indigo-900/60 pb-3.5">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: "daybook", label: "Daybook", icon: Calendar },
                        { id: "wallets", label: "Wallets", icon: Landmark },
                        { id: "pos", label: "Receipt", icon: Printer },
                        { id: "drawer", label: "Shift Drawer", icon: Receipt },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      const active = activeTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveTab(t.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                            active
                              ? "bg-[#ede9fe] dark:bg-indigo-600/30 text-[#5b3ff5] dark:text-indigo-200"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-indigo-950/60 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          <Icon size={13} />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="hidden sm:inline text-[11px] font-medium text-slate-400 dark:text-slate-400">
                    Sample Ledger
                  </span>
                </div>

                {/* Body */}
                <div className="pt-4 min-h-[275px] flex flex-col justify-between">
                  {activeTab === "daybook" && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                          Select a counter service
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {SERVICES.map((s, i) => {
                            const selected = selectedIdx === i;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => setSelectedIdx(i)}
                                className={`keep-gradient inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                  selected
                                    ? "bg-gradient-to-r from-[#5b3ff5] to-[#3b82f6] text-white keep-white shadow-sm"
                                    : "border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:border-indigo-300"
                                }`}
                              >
                                {s.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {/* Customer Paid */}
                        <div className="flex items-center justify-between rounded-2xl bg-slate-50/90 dark:bg-indigo-950/45 border border-slate-100 dark:border-indigo-900/50 px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300">
                              <IndianRupee size={15} />
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                              Customer paid ({current.full})
                            </span>
                          </div>
                          <span className="font-mono text-sm sm:text-base font-bold tabular-nums text-slate-950 dark:text-white shrink-0">
                            ₹{current.total.toLocaleString("en-IN")}.00
                          </span>
                        </div>

                        {/* Portal Fee Deducted */}
                        <div className="flex items-center justify-between rounded-2xl bg-slate-50/90 dark:bg-indigo-950/45 border border-slate-100 dark:border-indigo-900/50 px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300">
                              <MinusCircle size={15} />
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                              Portal fee deducted ({current.wallet})
                            </span>
                          </div>
                          <span className="font-mono text-sm sm:text-base font-bold tabular-nums text-slate-900 dark:text-slate-200 shrink-0">
                            −₹{current.govt.toLocaleString("en-IN")}.00
                          </span>
                        </div>

                        {/* Net Shop Profit (Highlighted Emerald Row) */}
                        <div className="keep-gradient flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#dcfce7] to-[#d1fae5] dark:from-emerald-500/20 dark:to-teal-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-4 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-200/80 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300">
                              <TrendingUp size={15} />
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-200">
                              Net shop profit
                            </span>
                          </div>
                          <span className="font-mono text-lg sm:text-xl font-extrabold tabular-nums text-emerald-800 dark:text-emerald-300 shrink-0">
                            ₹{current.profit.toLocaleString("en-IN")}.00
                          </span>
                        </div>
                      </div>

                      {/* Footer Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/60 border border-indigo-100/80 dark:border-indigo-900/50 px-4 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <Info size={14} className="text-[#5b3ff5] dark:text-indigo-400 shrink-0" />
                          Isolated automatically from daily revenue
                        </span>
                        <span className="font-mono font-bold text-[#5b3ff5] dark:text-indigo-300">
                          {marginPct}% net margin ↗
                        </span>
                      </div>
                    </div>
                  )}

                  {activeTab === "wallets" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {WALLETS.map((w) => (
                        <div
                          key={w.name}
                          className={`rounded-2xl border p-4 ${
                            w.low
                              ? "border-amber-300 dark:border-amber-600/50 bg-amber-50/70 dark:bg-amber-950/25"
                              : "border-slate-100 dark:border-indigo-900/60 bg-slate-50/80 dark:bg-indigo-950/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800 dark:text-white truncate">
                              {w.name}
                            </span>
                            {w.low && (
                              <span className="rounded-full bg-amber-200/80 dark:bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                                Low
                              </span>
                            )}
                          </div>
                          <p className="mt-2 font-mono text-xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                            ₹{w.bal.toLocaleString("en-IN")}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Alert below ₹{w.min.toLocaleString("en-IN")}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "pos" && (
                    <div className="mx-auto w-full max-w-xs rounded-2xl border border-dashed border-indigo-300 dark:border-indigo-700 bg-slate-50/90 dark:bg-indigo-950/50 p-5 font-mono text-xs space-y-2.5 text-slate-800 dark:text-slate-200">
                      <div className="text-center border-b border-dashed border-slate-300 dark:border-indigo-700 pb-2.5">
                        <p className="font-bold tracking-wide text-slate-950 dark:text-white">DIGITAL DEN</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Cash Receipt · #INV-1042 · 80mm
                        </p>
                      </div>
                      <div className="flex justify-between">
                        <span>{current.full}</span>
                        <span>₹{current.total}.00</span>
                      </div>
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>Govt Fee ({current.wallet})</span>
                        <span>₹{current.govt}.00</span>
                      </div>
                      <div className="flex justify-between border-t border-dashed border-slate-300 dark:border-indigo-700 pt-2 font-bold text-slate-950 dark:text-white">
                        <span>PAID (UPI)</span>
                        <span>₹{current.total}.00</span>
                      </div>
                    </div>
                  )}

                  {activeTab === "drawer" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-2xl border border-slate-100 dark:border-indigo-900/60 bg-slate-50/90 dark:bg-indigo-950/45 p-4">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Opening cash</span>
                          <p className="mt-1 font-mono text-lg font-extrabold text-slate-950 dark:text-white">
                            ₹2,000
                          </p>
                        </div>
                        <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-700/40 bg-emerald-50/70 dark:bg-emerald-950/25 p-4">
                          <span className="text-xs text-emerald-700 dark:text-emerald-300">Cash collected</span>
                          <p className="mt-1 font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                            +₹4,950
                          </p>
                        </div>
                        <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-700/50 bg-indigo-50/80 dark:bg-indigo-900/35 p-4">
                          <span className="text-xs text-indigo-700 dark:text-indigo-300">Expected drawer</span>
                          <p className="mt-1 font-mono text-lg font-extrabold text-indigo-700 dark:text-indigo-200">
                            ₹6,950
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-indigo-950/40 rounded-xl px-4 py-2.5">
                        Staff operators reconcile physical cash at shift end on{" "}
                        <code className="font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                          /staff/drawer
                        </code>{" "}
                        without viewing owner profit margins.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Colorful Rounded Directory Cards */}
          <div className="mt-10 sm:mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIRECTORY.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className={`group relative overflow-hidden rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-gradient-to-br ${card.cardTint} p-6 shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)] hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(37,43,104,0.13)] transition-all flex flex-col justify-between gap-6`}
                >
                  {/* Soft decorative corner blob */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full ${card.blobColor} transition-transform group-hover:scale-110`}
                  />

                  <div className="relative space-y-3.5">
                    <div
                      className={`keep-gradient inline-flex h-11 w-11 items-center justify-center rounded-2xl ${card.iconBg} text-white keep-white shadow-md`}
                    >
                      <Icon size={20} className="text-white keep-white" />
                    </div>
                    <h2 className="text-base font-bold text-slate-950 dark:text-white">
                      {card.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {card.desc}
                    </p>
                  </div>

                  <span
                    className={`relative inline-flex items-center gap-1.5 text-xs font-bold ${card.linkColor}`}
                  >
                    <span>Explore</span>
                    <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
