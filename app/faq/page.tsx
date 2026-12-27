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
    q: "How does subscription billing work?",
    a: "DenBooks uses Razorpay Standard Checkout for instant activation via UPI, Cards, or NetBanking. Your plan activates automatically within seconds of payment verification — no manual waiting required.",
  },
  {
    q: "What happens if the shop internet drops?",
    a: "DenBooks keeps a local-first cache so your counter can continue issuing bills and receipts, then syncs with Supabase cloud automatically when connectivity returns.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <MarketingShell>
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 lg:py-14">
        <div className="mb-8 space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
            Support &amp; Answers
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Common questions from CSC, Akshaya, and cyber café owners.
          </p>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-indigo-900/60 rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)] overflow-hidden">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-slate-950 dark:text-white cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-[#5b3ff5] dark:text-indigo-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 shadow-sm">
          <div>
            <p className="text-sm font-bold text-slate-950 dark:text-white">
              Ready to try it for your center?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Start a 14-day free trial or explore the live sandbox.
            </p>
          </div>
          <Link
            href="/signup"
            className="keep-gradient inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] hover:brightness-110 px-5 py-2.5 text-xs font-bold text-white keep-white shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition"
          >
            <span className="text-white keep-white">Start Free Trial</span>
            <ArrowRight size={14} className="text-white keep-white" />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
