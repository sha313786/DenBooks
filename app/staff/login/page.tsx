"use client";

import React, { useState, useEffect } from "react";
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
  Sparkles,
  Users,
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
    // If already logged in, redirect straight to staff workspace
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
      if (msg.includes("No active employee")) {
        setError("Mobile number not recognised. Ask your admin to add you in Employee Management first.");
      } else if (msg.includes("Incorrect")) {
        setError("Incorrect PIN. Please try again or contact your admin.");
      } else {
        setError(msg || "Login failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#f8fafc] dark:bg-[#09090b] px-4 py-8 text-slate-900 dark:text-zinc-100">
      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center">
              <img
                src="/logo.png"
                alt="DenBooks Logo"
                className="h-12 w-12 rounded-xl border border-slate-200 dark:border-zinc-700 object-cover"
              />
            </div>

            <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {centerName}
            </h1>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
              <ShieldCheck size={13} className="text-emerald-600 dark:text-emerald-400" />
              <span>Staff Counter Desk Login</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
              Enter your registered mobile number and PIN to begin your counter shift.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 block mb-1.5">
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
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                  4-Digit Security PIN
                </label>
                <span className="text-[10px] text-slate-500">Contact admin if forgotten</span>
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
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 pl-10 pr-11 py-2.5 text-base font-mono font-bold tracking-widest text-emerald-400 placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-sm font-semibold text-white transition shadow-xs disabled:opacity-50"
            >
              <LogIn size={16} />
              <span>{loading ? "Verifying PIN..." : "Login to Counter Desk"}</span>
            </button>
          </form>

          {/* Admin Switcher */}
          <div className="mt-5 text-center">
            <a
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              <span>Are you the Shop Owner / Admin?</span>
              <ArrowRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
