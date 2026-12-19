"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Receipt,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Users,
  LayoutDashboard,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { isAdminEmail } from "@/lib/admin-auth";
import { clearTenantCache } from "@/lib/services/tenant";
import { triggerGlobalLoader, stopGlobalLoader } from "@/components/GlobalTransitionLoader";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const router = useRouter();
  const pathname = usePathname();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    triggerGlobalLoader("Signing in...");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        throw authError;
      }

      // Clear any stale cached tenant context from a previous login or staff session
      clearTenantCache();

      if (typeof document !== "undefined") {
        document.cookie = "dd_admin_session=1; path=/; max-age=86400; SameSite=Lax";
      }

      if (isAdminEmail(data.user?.email)) {
        router.push("/admin/super");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      stopGlobalLoader();
      setError(err.message || "Failed to sign in. Please verify your email and password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#f8fafc] dark:bg-[#09090b] px-4 py-8 text-slate-900 dark:text-zinc-100">
      {/* Top Bar Controls */}
      <div className="absolute top-4 left-4 right-4 z-50 flex items-center justify-between">
        <Link
          href="/"
          className="text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition"
        >
          &larr; Back to Home
        </Link>
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
          <div className="text-center">
            <Link
              href="/"
              className="inline-block mx-auto mb-2 group"
            >
              <img
                src="/navbar-logo.png"
                alt="DenBooks Logo"
                className="h-12 w-12 rounded-xl border border-slate-200 dark:border-zinc-700 object-cover mx-auto transition"
              />
            </Link>
            <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Sign in to DenBooks
            </h1>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
              Enter your center owner credentials to access your accounting dashboard.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4 text-xs">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="owner@yourcenter.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <span className="text-[10px] text-slate-500">Owner security key</span>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-semibold text-white transition shadow-xs disabled:opacity-50"
            >
              <span>{loading ? "Signing in..." : "Sign In to Dashboard"}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-zinc-800 text-center text-xs text-slate-500 dark:text-zinc-400">
            Don't have an account?{" "}
            <Link href="/signup" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Start Free Trial
            </Link>
          </div>

          {/* Staff Counter Desk link */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 text-center">
            <Link
              href="/staff/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
            >
              <Users size={13} className="text-teal-400" />
              <span>Are you Counter Staff? <b>Staff PIN Login &rarr;</b></span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
