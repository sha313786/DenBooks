"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Phone,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Users,
  Receipt,
  Clock3,
} from "lucide-react";
import { staffLogin, getStaffSession, staffLogout } from "@/lib/services/employee.service";
import { triggerGlobalLoader, stopGlobalLoader } from "@/components/GlobalTransitionLoader";
import ThemeToggle from "@/components/ThemeToggle";

export default function StaffLoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [centerName, setCenterName] = useState("DenBooks Counter Desk");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("denbooks_current_tenant");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.name) setCenterName(parsed.name);
        }
      } catch {}

      if (window.location.search.includes("switch=true")) {
        staffLogout();
        return;
      }
    }
    const session = getStaffSession();
    if (session) {
      router.replace("/staff");
      return;
    }
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("Please enter your mobile phone number or name.");
      return;
    }
    if (!pin.trim()) {
      setError("Please enter your 4-digit PIN.");
      return;
    }

    setLoading(true);
    triggerGlobalLoader("Verifying PIN...");
    try {
      await staffLogin(identifier.trim(), pin.trim());
      router.replace("/staff");
    } catch (err: any) {
      stopGlobalLoader();
      const msg: string = err.message || "";
      if (msg.includes("Too many failed")) {
        setError(msg);
      } else if (msg.includes("currently unavailable")) {
        setError(msg);
      } else {
        setError("Invalid credentials. Please verify your mobile number and PIN.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full grid md:grid-cols-12 bg-[#f2f4fc] dark:bg-[#0b1026] text-slate-900 dark:text-white font-sans antialiased">
      {/* LEFT PANEL: Deep Indigo Brand Showcase */}
      <aside
        className="keep-gradient relative hidden md:flex md:col-span-5 lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden p-10 lg:p-12 xl:p-16 text-white keep-white"
        style={{
          background: "linear-gradient(135deg, #0e1954 0%, #1c2b8f 52%, #3454e8 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="keep-gradient absolute -top-28 -right-24 h-[460px] w-[460px] rounded-full bg-gradient-to-br from-[#6d4aff]/50 to-[#38bdf8]/20 blur-3xl" />
          <div className="keep-gradient absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full bg-[#4f46e5]/40 blur-3xl" />
          <div className="keep-gradient absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#091240]/60 to-transparent" />
          <svg
            className="absolute bottom-0 left-0 w-full h-44 text-[#2f6bff]/25"
            viewBox="0 0 800 180"
            preserveAspectRatio="none"
            fill="currentColor"
          >
            <path d="M0,120 C200,40 420,170 640,95 C720,68 770,75 800,82 L800,180 L0,180 Z" />
          </svg>
        </div>

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <img
              src="/navbar-logo.png"
              alt="DenBooks"
              className="h-10 w-10 rounded-xl object-cover ring-2 ring-white/20 shadow-lg group-hover:scale-105 transition"
            />
            <span className="text-xl font-bold tracking-tight text-white keep-white">DenBooks</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-lg space-y-7">
          <h1 className="text-4xl xl:text-[3rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-white keep-white">
            Fast Counter Desk
            <br />
            for{" "}
            <span className="relative inline-block text-[#a5b4fc]">
              Every Shift
              <svg
                viewBox="0 0 180 12"
                className="absolute -bottom-1.5 left-0 w-full h-3 text-[#7c3aed]"
                fill="none"
              >
                <path
                  d="M2 9C55 2 125 2 178 7"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-base leading-relaxed text-indigo-100 keep-white max-w-md">
            Issue bills, print thermal receipts, and close your cash drawer securely with your personal staff PIN.
          </p>

          <ul className="space-y-4 pt-2">
            {[
              { icon: Receipt, label: "Instant Billing & Thermal Slips" },
              { icon: Clock3, label: "Shift Drawer Reconciliation" },
              { icon: ShieldCheck, label: "Encrypted PIN & Session Protection" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label} className="flex items-center gap-3.5 text-sm font-medium text-white keep-white">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#1e3a8a] shadow-md">
                    <Icon size={17} />
                  </span>
                  <span className="text-white keep-white">{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative z-10 text-xs keep-white" style={{ color: "rgba(224, 231, 255, 0.85)" }}>
          © {new Date().getFullYear()} DenBooks · Staff Counter Desk
        </div>
      </aside>

      {/* RIGHT PANEL: Floating Staff PIN Login Card */}
      <main className="relative md:col-span-7 lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center px-4 py-12 sm:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-6 hidden sm:grid grid-cols-5 gap-2.5 opacity-40"
        >
          {Array.from({ length: 15 }).map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#6d4aff]/50" />
          ))}
        </div>

        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition"
          >
            &larr; Back to Home
          </Link>
          <ThemeToggle />
        </div>

        <div className="relative z-10 w-full max-w-[420px]">
          <div className="rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-7 sm:p-9 shadow-[0_24px_60px_rgba(37,43,104,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <div className="text-center">
              <div className="mx-auto mb-3 inline-block">
                <img
                  src="/logo.png"
                  alt="DenBooks Logo"
                  className="h-14 w-14 rounded-2xl object-cover shadow-[0_10px_24px_rgba(79,70,229,0.28)] mx-auto"
                />
              </div>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                {centerName}
              </h1>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 px-3 py-0.5 text-[11px] font-bold text-[#5b3ff5] dark:text-indigo-200 border border-indigo-200 dark:border-indigo-500/30">
                <Users size={12} />
                <span>Staff Counter Desk Login</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Enter your registered mobile number and PIN to begin your shift.
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                  Staff Mobile Number
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="10-digit mobile number"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 pl-10 pr-4 py-3 text-sm text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    4-Digit Security PIN
                  </label>
                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    Contact admin if forgotten
                  </span>
                </div>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPin ? "text" : "password"}
                    required
                    maxLength={6}
                    placeholder="••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 pl-10 pr-11 py-3 text-base font-mono font-bold tracking-widest text-slate-950 dark:text-emerald-300 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    aria-label={showPin ? "Hide PIN" : "Show PIN"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer"
                  >
                    {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="keep-gradient w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] hover:brightness-110 py-3 text-sm font-semibold text-white keep-white shadow-[0_10px_24px_rgba(79,70,229,0.32)] transition active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <LogIn size={16} className="text-white keep-white" />
                <span className="text-white keep-white">
                  {loading ? "Verifying PIN..." : "Login to Counter Desk"}
                </span>
                <ArrowRight size={15} className="text-white keep-white" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-indigo-900/60 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#5b3ff5] dark:hover:text-white transition font-medium"
              >
                <span>Are you the Shop Owner / Admin?</span>
                <strong className="font-bold text-[#5b3ff5] dark:text-indigo-300">
                  Owner Sign In &rarr;
                </strong>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
