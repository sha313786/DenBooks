"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Landmark,
  Moon,
  Play,
  Printer,
  Receipt,
  ShieldCheck,
  Sun,
  Users,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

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

const FAQS = [
  {
    q: "Why do generic billing apps fail for CSC and Akshaya centres?",
    a: "Standard apps treat the entire customer payment (for example ₹1,750 on a passport application) as your revenue. DenBooks separates the ₹1,500 government portal deduction from your ₹250 service charge so your daily profit and tax figures stay accurate.",
  },
  {
    q: "Does it work with 58mm and 80mm thermal receipt printers?",
    a: "Yes. DenBooks prints 58mm, 80mm, and A4/A5 slips directly from your browser on USB, Bluetooth, or Wi-Fi thermal printers (TVS, Epson, NGX, Everycom, Rugtek) without custom drivers.",
  },
  {
    q: "Can staff use the counter POS without seeing owner profits?",
    a: "Yes. Counter operators sign in at /staff/login with a 4–6 digit PIN. They can issue tokens, bill services, and reconcile their shift drawer without viewing center-wide profits or owner settings.",
  },
  {
    q: "How does Direct UPI subscription billing work?",
    a: "You pay directly via any UPI app with zero payment-gateway markup and submit the 12-digit UTR reference. Your workspace gets immediate 24-hour grace access while the UTR is verified.",
  },
  {
    q: "What happens if the shop internet drops?",
    a: "DenBooks keeps a local-first cache so your counter can continue issuing bills and receipts offline, then syncs with Supabase when connectivity returns.",
  },
];

export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [selectedService, setSelectedService] = useState<keyof typeof SERVICE_PRESETS>("passport");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const sim = SERVICE_PRESETS[selectedService];

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="DenBooks"
              className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 object-cover"
            />
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              DenBooks
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition">
              Features
            </a>
            <a href="#simulator" className="hover:text-slate-900 dark:hover:text-white transition">
              Profit Split
            </a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition">
              Pricing
            </a>
            <a href="#faq" className="hover:text-slate-900 dark:hover:text-white transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link
              href="/login"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white transition shadow-2xs"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="inline-flex items-center gap-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Built for CSC Digital Seva, Akshaya Centres &amp; Cyber Cafés
            </p>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Separate Government Wallet Fees from{" "}
              <span className="text-emerald-600 dark:text-emerald-400">Real Shop Profit.</span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              General retail software mixes portal pass-through fees with your earnings. DenBooks tracks e-District &amp; CSC advance wallets, prints 58mm/80mm thermal receipts, and balances shift drawers automatically.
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
                <span>Try Live Sandbox</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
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

          {/* Right: Clean Ledger Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Sample Transaction Breakdown
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {sim.label}
                  </p>
                </div>
                <span className="rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Auto-Split
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                  <span className="text-slate-600 dark:text-slate-300">Customer Paid</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    ₹ {sim.customerPaid.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                  <div>
                    <span className="text-slate-600 dark:text-slate-300 block">Govt / Portal Fee</span>
                    <span className="text-[11px] text-slate-400">Deducted from {sim.portal}</span>
                  </div>
                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                    − ₹ {sim.govtFee.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-3">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                    Net Shop Revenue
                  </span>
                  <span className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
                    ₹ {sim.shopProfit.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything a service center counter runs on
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Designed around daily citizen-service workflows rather than generic retail inventory.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Landmark,
                title: "Portal Wallet Tracking",
                desc: "Track live balances for e-District, CSC Digital Seva, and BBPS wallets with low-balance alerts.",
              },
              {
                icon: Receipt,
                title: "Fee Isolation Daybook",
                desc: "Every bill splits government pass-through fees from your shop charges automatically.",
              },
              {
                icon: Printer,
                title: "58mm & 80mm Thermal POS",
                desc: "Print clean thermal customer receipts and daily shift summaries straight from your browser.",
              },
              {
                icon: Users,
                title: "Staff PINs & Drawer",
                desc: "Give operators a focused front-desk view (/staff) while keeping owner profits private.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-900 p-5 space-y-2.5"
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Profit Split Simulator */}
      <section id="simulator" className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              See how fee isolation works
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Select a service below to compare total cash collected vs. real shop profit.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SERVICE_PRESETS) as Array<keyof typeof SERVICE_PRESETS>).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedService(key)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    selectedService === key
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {SERVICE_PRESETS[key].label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3 pt-2">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Cash / UPI Collected</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                  ₹ {sim.customerPaid.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Portal Wallet Deducted</p>
                <p className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
                  ₹ {sim.govtFee.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-4">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  Real Shop Profit
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  ₹ {sim.shopProfit.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Simple, transparent pricing
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                14-day free trial on all plans. Pay via Direct UPI with 0% gateway fees.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1 self-start">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  billingCycle === "monthly"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  billingCycle === "annual"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Annual (Save ~37%)
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                name: "Single Counter",
                desc: "For solo operators & small cyber cafés",
                monthly: 199,
                annual: 1499,
                featured: false,
                features: [
                  "1 Owner + 1 Counter Desk",
                  "Fee-isolated Daybook & Khata",
                  "58mm & 80mm Thermal Receipts",
                  "4 Portal Advance Wallets",
                ],
              },
              {
                name: "Pro Center",
                desc: "For busy Akshaya & CSC Digital Seva centres",
                monthly: 349,
                annual: 2499,
                featured: true,
                features: [
                  "Up to 5 Staff PIN Logins",
                  "Queue Tokens & Shift Drawer",
                  "Unlimited Portal Wallets",
                  "WhatsApp Khata Reminders",
                ],
              },
              {
                name: "Multi-Branch",
                desc: "For multi-desk or multi-center owners",
                monthly: 699,
                annual: 4999,
                featured: false,
                features: [
                  "Unlimited Staff Operators",
                  "Role-Based Permissions (RBAC)",
                  "Consolidated CSV & Audit Logs",
                  "Priority Onboarding Support",
                ],
              },
            ].map((plan) => {
              const price = billingCycle === "monthly" ? plan.monthly : plan.annual;
              const period = billingCycle === "monthly" ? "/month" : "/year";
              return (
                <div
                  key={plan.name}
                  className={`rounded-xl border p-6 flex flex-col justify-between bg-[#f8fafc] dark:bg-slate-900 ${
                    plan.featured
                      ? "border-indigo-600 dark:border-indigo-500 ring-1 ring-indigo-600/20"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {plan.name}
                      </h3>
                      {plan.featured && (
                        <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{plan.desc}</p>

                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
                        ₹{price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{period}</span>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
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
                        ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                        : "border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    Start 14-Day Free Trial
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
            Frequently asked questions
          </h2>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 dark:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-indigo-600 dark:text-indigo-400" />
            <span>© {new Date().getFullYear()} DenBooks · Built for Indian Citizen Service Centers</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/staff/login" className="hover:text-slate-900 dark:hover:text-white">
              Staff Login
            </Link>
            <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white">
              Terms
            </Link>
            <Link href="/refund-policy" className="hover:text-slate-900 dark:hover:text-white">
              Refund Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
