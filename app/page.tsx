"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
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
    num: "01",
    href: "/features",
    title: "Platform Features",
    desc: "Portal advance wallets, fee-isolated daybook, 58mm/80mm thermal receipts, and staff PIN isolation.",
  },
  {
    num: "02",
    href: "/simulator",
    title: "Profit Split Simulator",
    desc: "Test any service charge and government deduction to preview exact net margin and printed slips.",
  },
  {
    num: "03",
    href: "/pricing",
    title: "Plans & Checkout",
    desc: "Simple monthly or annual pricing from ₹199/mo with instant Razorpay activation (UPI, cards, netbanking).",
  },
  {
    num: "04",
    href: "/faq",
    title: "FAQ & Setup Guide",
    desc: "Thermal printer setup, multi-staff controls, data backup, and day-end cash reconciliation.",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("daybook");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = SERVICES[selectedIdx];
  const marginPct = Math.round((current.profit / current.total) * 100);

  return (
    <MarketingShell>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Editorial Copy */}
          <div className="lg:col-span-5 space-y-6 min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-zinc-400">
              Accounting &amp; POS for CSC, Akshaya &amp; Cyber Cafés
            </p>

            <h1 className="text-[2.15rem] sm:text-5xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white leading-[1.08]">
              Know your real profit on every bill.
            </h1>

            <p className="text-[15px] leading-relaxed text-slate-600 dark:text-zinc-400 max-w-md">
              Standard billing tools lump government portal fees into your sales. DenBooks separates pass-through fees, tracks prepaid portal wallets, and closes every shift drawer to the rupee.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 px-5 py-2.5 text-sm font-medium text-white dark:text-zinc-950 transition"
              >
                <span>Start 14-day free trial</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-50 dark:hover:bg-zinc-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-zinc-200 transition"
              >
                <span>View pricing</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-slate-900 dark:text-zinc-200" />
                No card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-slate-900 dark:text-zinc-200" />
                58mm / 80mm thermal POS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-slate-900 dark:text-zinc-200" />
                Instant Razorpay activation
              </span>
            </div>
          </div>

          {/* Right: Hairline Ledger Preview (no fake macOS dots, no glows) */}
          <div className="lg:col-span-7 min-w-0">
            <div className="border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10]">
              {/* Clean underline tab bar */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-5 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-5 shrink-0">
                  {(
                    [
                      { id: "daybook", label: "Daybook" },
                      { id: "wallets", label: "Wallets" },
                      { id: "pos", label: "Receipt" },
                      { id: "drawer", label: "Shift Drawer" },
                    ] as const
                  ).map((t) => {
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`relative py-3.5 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                          active
                            ? "text-slate-950 dark:text-white"
                            : "text-slate-500 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300"
                        }`}
                      >
                        {t.label}
                        {active && (
                          <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-slate-950 dark:bg-white" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden sm:inline text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                  Sample ledger
                </span>
              </div>

              {/* Preview Body */}
              <div className="p-5 sm:p-6 min-h-[296px] flex flex-col justify-between">
                {activeTab === "daybook" && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 dark:text-zinc-400">
                        Select a counter service
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SERVICES.map((s, i) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSelectedIdx(i)}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium border transition cursor-pointer ${
                              selectedIdx === i
                                ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                                : "border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-400 dark:hover:border-zinc-600"
                            }`}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-zinc-800 border-y border-slate-200 dark:border-zinc-800 text-sm">
                      <div className="flex items-center justify-between py-3">
                        <span className="text-slate-600 dark:text-zinc-400">
                          Customer paid ({current.full})
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-950 dark:text-white">
                          ₹{current.total.toLocaleString("en-IN")}.00
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-3">
                        <span className="text-slate-600 dark:text-zinc-400">
                          Portal fee deducted ({current.wallet})
                        </span>
                        <span className="font-mono tabular-nums text-slate-700 dark:text-zinc-300">
                          −₹{current.govt.toLocaleString("en-IN")}.00
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-3.5">
                        <span className="font-medium text-slate-950 dark:text-white">
                          Net shop profit
                        </span>
                        <span className="font-mono text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                          ₹{current.profit.toLocaleString("en-IN")}.00
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                      <span>Isolated automatically from daily revenue</span>
                      <span className="font-mono font-medium text-slate-900 dark:text-zinc-200">
                        {marginPct}% net margin
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === "wallets" && (
                  <div className="divide-y divide-slate-200 dark:divide-zinc-800 border-y border-slate-200 dark:border-zinc-800 text-sm">
                    {WALLETS.map((w) => (
                      <div key={w.name} className="flex items-center justify-between py-3.5 gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                            {w.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-zinc-500">
                            Alert below ₹{w.min.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {w.low && (
                            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                              Low balance
                            </span>
                          )}
                          <span className="font-mono font-semibold tabular-nums text-slate-950 dark:text-white">
                            ₹{w.bal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "pos" && (
                  <div className="mx-auto w-full max-w-xs border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 p-5 font-mono text-xs space-y-2.5 text-slate-800 dark:text-zinc-200">
                    <div className="text-center border-b border-dashed border-slate-300 dark:border-zinc-700 pb-2.5">
                      <p className="font-semibold tracking-wide">DIGITAL DEN</p>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        Cash Receipt · #INV-1042 · 80mm
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <span>{current.full}</span>
                      <span>₹{current.total}.00</span>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                      <span>Govt Fee ({current.wallet})</span>
                      <span>₹{current.govt}.00</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-slate-300 dark:border-zinc-700 pt-2 font-semibold">
                      <span>PAID (UPI)</span>
                      <span>₹{current.total}.00</span>
                    </div>
                  </div>
                )}

                {activeTab === "drawer" && (
                  <div className="space-y-5">
                    <div className="divide-y divide-slate-200 dark:divide-zinc-800 border-y border-slate-200 dark:border-zinc-800 text-sm">
                      <div className="flex items-center justify-between py-3">
                        <span className="text-slate-600 dark:text-zinc-400">Opening cash</span>
                        <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                          ₹2,000.00
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-3">
                        <span className="text-slate-600 dark:text-zinc-400">Cash collected</span>
                        <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                          +₹4,950.00
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-3.5">
                        <span className="font-medium text-slate-950 dark:text-white">
                          Expected in drawer
                        </span>
                        <span className="font-mono text-lg font-semibold tabular-nums text-slate-950 dark:text-white">
                          ₹6,950.00
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                      Staff operators reconcile physical cash at shift end on{" "}
                      <code className="font-mono text-slate-700 dark:text-zinc-300">/staff/drawer</code>{" "}
                      without viewing owner profit margins.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Directory Band (no floating icon cards) */}
      <section className="border-t border-slate-200 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-200 dark:divide-zinc-800">
            {DIRECTORY.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group py-8 lg:py-10 lg:px-6 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between gap-5 transition-colors hover:bg-slate-50/70 dark:hover:bg-zinc-900/40"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                      {item.num}
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="text-slate-400 dark:text-zinc-500 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"
                    />
                  </div>
                  <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                    {item.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                    {item.desc}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-900 dark:text-zinc-200 underline underline-offset-4 decoration-slate-300 dark:decoration-zinc-700 group-hover:decoration-slate-900 dark:group-hover:decoration-white transition">
                  Explore
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
