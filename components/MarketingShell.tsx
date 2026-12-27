"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const NAV_ITEMS = [
  { label: "Overview", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Simulator", href: "/simulator" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
];

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fc] dark:bg-[#0b1026] text-slate-900 dark:text-white font-sans antialiased">
      {/* Floating Header */}
      <div className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 pointer-events-none">
        <header className="pointer-events-auto mx-auto max-w-6xl rounded-2xl border border-white/80 dark:border-indigo-900/50 bg-white/95 dark:bg-[#111736]/95 backdrop-blur-md shadow-[0_8px_30px_rgba(37,43,104,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between px-4 sm:px-5 h-15 gap-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <img
                src="/navbar-logo.png"
                alt="DenBooks"
                className="h-8 w-8 rounded-xl object-cover shadow-sm"
              />
              <span className="text-base font-bold tracking-tight text-slate-950 dark:text-white">
                DenBooks
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative py-2 text-[13px] font-semibold transition-colors ${
                      active
                        ? "text-slate-950 dark:text-white"
                        : "text-slate-500 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/60 transition cursor-pointer"
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <Link
                href="/login"
                className="rounded-full border border-slate-200 dark:border-indigo-700/70 bg-white dark:bg-indigo-950/50 px-4 py-2 text-[13px] font-semibold text-slate-800 dark:text-white hover:border-indigo-300 hover:text-indigo-600 dark:hover:bg-indigo-900/60 transition"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="keep-gradient hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] hover:brightness-110 px-4 py-2 text-[13px] font-semibold text-white keep-white shadow-[0_6px_18px_rgba(79,70,229,0.32)] transition"
              >
                <span className="text-white keep-white">Get started</span>
                <ArrowRight size={14} className="text-white keep-white" />
              </Link>
            </div>
          </div>

          {/* Mobile sub-nav */}
          <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 dark:border-indigo-900/50 px-4 py-2 no-scrollbar">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 text-xs font-semibold transition ${
                    active
                      ? "text-indigo-600 dark:text-indigo-300 underline underline-offset-4 decoration-2"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>
      </div>

      <main className="flex-1">{children}</main>

      {/* Deep Navy Footer */}
      <footer
        className="keep-gradient keep-white border-t border-indigo-900/40"
        style={{ backgroundColor: "#0e1435", color: "#cbd5e1" }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/navbar-logo.png"
              alt="DenBooks"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/15"
            />
            <div className="leading-tight">
              <p className="text-sm font-bold text-white keep-white" style={{ color: "#ffffff" }}>DenBooks</p>
              <p className="text-[11px]" style={{ color: "#94a3b8" }}>
                © {new Date().getFullYear()} DenBooks · Accounting for Citizen Service Centers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium" style={{ color: "#cbd5e1" }}>
            <Link href="/features" className="hover:text-white transition keep-white" style={{ color: "#cbd5e1" }}>Features</Link>
            <Link href="/simulator" className="hover:text-white transition keep-white" style={{ color: "#cbd5e1" }}>Simulator</Link>
            <Link href="/pricing" className="hover:text-white transition keep-white" style={{ color: "#cbd5e1" }}>Pricing</Link>
            <Link href="/staff/login" className="hover:text-white transition keep-white" style={{ color: "#cbd5e1" }}>Staff Desk</Link>
            <Link href="/privacy" className="hover:text-white transition keep-white" style={{ color: "#cbd5e1" }}>Privacy</Link>
            <Link href="/terms" className="hover:text-white transition keep-white" style={{ color: "#cbd5e1" }}>Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
