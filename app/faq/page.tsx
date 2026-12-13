"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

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

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <MarketingShell>
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-12 lg:py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Support &amp; Answers
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Common questions from CSC, Akshaya, and cyber café owners.
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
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

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Ready to try it for your center?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Start a 14-day free trial or explore the live sandbox.
            </p>
          </div>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition"
          >
            <span>Start Free Trial</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
