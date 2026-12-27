"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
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
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 font-sans antialiased">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-[#09090b]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16 gap-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/navbar-logo.png"
              alt="DenBooks"
              className="h-7 w-7 rounded-md object-cover ring-1 ring-slate-900/10 dark:ring-white/10"
            />
            <span className="text-[15px] font-semibold tracking-tight text-slate-950 dark:text-white">
              DenBooks
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-[13px] font-medium transition-colors ${
                    active
                      ? "text-slate-950 dark:text-white"
                      : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 transition cursor-pointer"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <Link
              href="/login"
              className="px-3 py-1.5 text-[13px] font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white transition"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="hidden sm:inline-flex rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 px-3.5 py-1.5 text-[13px] font-medium text-white dark:text-zinc-950 transition"
            >
              Get started
            </Link>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 dark:border-zinc-800 px-4 py-2 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 text-xs font-medium transition ${
                  active
                    ? "text-slate-950 dark:text-white underline underline-offset-4"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#09090b] py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
          <span>© {new Date().getFullYear()} DenBooks · Accounting for Citizen Service Centers</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/features" className="hover:text-slate-900 dark:hover:text-white transition">Features</Link>
            <Link href="/simulator" className="hover:text-slate-900 dark:hover:text-white transition">Simulator</Link>
            <Link href="/pricing" className="hover:text-slate-900 dark:hover:text-white transition">Pricing</Link>
            <Link href="/staff/login" className="hover:text-slate-900 dark:hover:text-white transition">Staff Desk</Link>
            <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white transition">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
