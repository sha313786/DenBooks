"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Printer, Receipt } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

const SERVICE_PRESETS = {
  passport: {
    label: "Fresh Passport Application",
    portal: "Passport Seva Wallet",
    customerPaid: 1750,
    govtFee: 1500,
    shopProfit: 250,
  },
  sarathi: {
    label: "Driving Licence Renewal",
    portal: "Parivahan Sarathi Wallet",
    customerPaid: 950,
    govtFee: 750,
    shopProfit: 200,
  },
  edistrict: {
    label: "Income / Caste Certificate",
    portal: "State e-District Wallet",
    customerPaid: 150,
    govtFee: 50,
    shopProfit: 100,
  },
  kseb: {
    label: "Electricity Bill (BBPS)",
    portal: "CSC Utility Wallet",
    customerPaid: 2130,
    govtFee: 2100,
    shopProfit: 30,
  },
} as const;

export default function SimulatorPage() {
  const [selectedService, setSelectedService] = useState<keyof typeof SERVICE_PRESETS>("passport");
  const [paperSize, setPaperSize] = useState<"58mm" | "80mm">("80mm");
  const [customTotal, setCustomTotal] = useState<number>(SERVICE_PRESETS.passport.customerPaid);
  const [customGovt, setCustomGovt] = useState<number>(SERVICE_PRESETS.passport.govtFee);

  const sim = SERVICE_PRESETS[selectedService];
  const customerPaid = Math.max(0, customTotal);
  const govtFee = Math.max(0, Math.min(customGovt, customerPaid));
  const shopProfit = Math.max(0, customerPaid - govtFee);
  const marginPct = customerPaid > 0 ? Math.round((shopProfit / customerPaid) * 100) : 0;

  function handlePresetSelect(key: keyof typeof SERVICE_PRESETS) {
    setSelectedService(key);
    setCustomTotal(SERVICE_PRESETS[key].customerPaid);
    setCustomGovt(SERVICE_PRESETS[key].govtFee);
  }

  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 lg:py-14">
        <div className="max-w-2xl mb-8 space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
            Interactive Profit Split
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Fee Isolation &amp; Thermal Receipt Simulator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Select a citizen service below to see how DenBooks splits portal deductions from your shop profit and formats the customer slip.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Controls & Breakdown */}
          <div className="lg:col-span-7 rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)] space-y-6">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2.5">
                1. Choose Service Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(Object.keys(SERVICE_PRESETS) as Array<keyof typeof SERVICE_PRESETS>).map((key) => {
                  const active = selectedService === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handlePresetSelect(key)}
                      className={`keep-gradient rounded-2xl px-4 py-3 text-left text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-sm"
                          : "border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 text-slate-700 dark:text-slate-300 hover:border-indigo-300"
                      }`}
                    >
                      <span className={active ? "text-white keep-white" : ""}>
                        {SERVICE_PRESETS[key].label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                  Customer Paid (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={customTotal}
                  onChange={(e) => setCustomTotal(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 font-mono text-sm font-bold text-slate-950 dark:text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                  Govt / Portal Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={customGovt}
                  onChange={(e) => setCustomGovt(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 font-mono text-sm font-bold text-slate-950 dark:text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="keep-gradient rounded-2xl border border-blue-200/80 bg-gradient-to-br from-[#eff6ff] to-[#e0f2fe] dark:from-[#10213d] dark:to-[#0d1930] dark:border-sky-500/30 p-4">
                <p className="text-xs font-semibold text-blue-900 dark:text-sky-300">Customer Paid</p>
                <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                  ₹ {customerPaid.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="keep-gradient rounded-2xl border border-violet-200/80 bg-gradient-to-br from-[#f5f3ff] to-[#ede9fe] dark:from-[#1f1842] dark:to-[#171233] dark:border-violet-500/30 p-4">
                <p className="text-xs font-semibold text-violet-900 dark:text-violet-300">Portal Deducted</p>
                <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-violet-950 dark:text-white">
                  ₹ {govtFee.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="keep-gradient rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#dcfce7] to-[#d1fae5] dark:from-[#0f2b27] dark:to-[#0c2123] dark:border-emerald-500/30 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    Real Shop Profit
                  </p>
                  <span className="rounded-full bg-white/80 dark:bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200">
                    {marginPct}%
                  </span>
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-emerald-800 dark:text-emerald-300">
                  ₹ {shopProfit.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-indigo-900/60 pt-4">
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Wallet affected: <strong className="text-slate-950 dark:text-white">{sim.portal}</strong>
              </span>
              <Link
                href="/signup"
                className="keep-gradient inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] hover:brightness-110 px-5 py-2 text-xs font-bold text-white keep-white shadow-[0_6px_16px_rgba(79,70,229,0.28)] transition"
              >
                <span className="text-white keep-white">Start Free Trial</span>
                <ArrowRight size={14} className="text-white keep-white" />
              </Link>
            </div>
          </div>

          {/* Right Thermal Slip Preview */}
          <div className="lg:col-span-5 rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <Printer size={15} className="text-[#5b3ff5] dark:text-indigo-400" />
                  <span>Thermal Receipt Preview</span>
                </div>
                <div className="inline-flex rounded-full border border-slate-200 dark:border-indigo-800 bg-slate-50 dark:bg-indigo-950/60 p-0.5 text-[11px]">
                  {(["58mm", "80mm"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPaperSize(sz)}
                      className={`keep-gradient rounded-full px-3 py-1 font-bold cursor-pointer transition ${
                        paperSize === sz
                          ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <span className={paperSize === sz ? "text-white keep-white" : ""}>{sz}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`mx-auto rounded-2xl border border-dashed border-indigo-300 dark:border-indigo-700 bg-slate-50 dark:bg-indigo-950/40 p-5 font-mono text-xs text-slate-800 dark:text-slate-200 ${
                  paperSize === "58mm" ? "max-w-[240px]" : "max-w-[320px]"
                }`}
              >
                <div className="text-center border-b border-dashed border-slate-300 dark:border-indigo-700 pb-2.5 mb-2.5">
                  <p className="font-bold text-sm text-slate-950 dark:text-white">DIGITAL DEN</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Cash Receipt · {paperSize}</p>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span>Service:</span>
                    <span className="font-semibold text-right">{sim.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Govt Fee:</span>
                    <span>₹{govtFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service Charge:</span>
                    <span>₹{shopProfit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-300 dark:border-indigo-700 pt-2 font-bold text-xs text-slate-950 dark:text-white">
                    <span>TOTAL PAID:</span>
                    <span>₹{customerPaid.toFixed(2)}</span>
                  </div>
                </div>
                <p className="mt-3 text-center text-[10px] text-slate-400">
                  Thank you · Powered by DenBooks
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <Receipt size={13} />
              <span>Works with standard browser print on any ESC/POS printer</span>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
