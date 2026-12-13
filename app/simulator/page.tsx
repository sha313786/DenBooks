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
  const sim = SERVICE_PRESETS[selectedService];

  return (
    <MarketingShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 lg:py-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Interactive Profit Split
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Fee Isolation &amp; Thermal Receipt Simulator
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Select a citizen service below to see how DenBooks splits portal deductions from your shop profit and formats the customer slip.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Controls & Breakdown */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs space-y-6">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2.5">
                1. Choose Service Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(Object.keys(SERVICE_PRESETS) as Array<keyof typeof SERVICE_PRESETS>).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedService(key)}
                    className={`rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      selectedService === key
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    {SERVICE_PRESETS[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Customer Paid</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                  ₹ {sim.customerPaid.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Portal Deducted</p>
                <p className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
                  ₹ {sim.govtFee.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  Real Shop Profit
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  ₹ {sim.shopProfit.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Wallet affected: <strong className="text-slate-800 dark:text-slate-200">{sim.portal}</strong>
              </span>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition"
              >
                <span>Start Free Trial</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right Thermal Slip Preview */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Printer size={15} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Thermal Receipt Preview</span>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 text-[11px]">
                  {(["58mm", "80mm"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPaperSize(sz)}
                      className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                        paperSize === sz
                          ? "bg-indigo-600 text-white"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`mx-auto rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-800 dark:text-slate-200 ${
                  paperSize === "58mm" ? "max-w-[240px]" : "max-w-[320px]"
                }`}
              >
                <div className="text-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-2 mb-2">
                  <p className="font-bold text-sm">AKSHAYA E-CENTRE</p>
                  <p className="text-[10px] text-slate-500">Citizen Service Receipt · {paperSize}</p>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span>Service:</span>
                    <span className="font-semibold text-right">{sim.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Govt Fee:</span>
                    <span>₹{sim.govtFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service Charge:</span>
                    <span>₹{sim.shopProfit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-300 dark:border-slate-700 pt-1.5 font-bold text-xs">
                    <span>TOTAL PAID:</span>
                    <span>₹{sim.customerPaid.toFixed(2)}</span>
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
