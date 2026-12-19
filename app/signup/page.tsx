"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Receipt,
  Store,
  Phone,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Sun,
  Moon,
  Upload,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  saveTenantSubscription,
  TenantSubscription,
} from "@/lib/services/subscription.service";
import { useTheme } from "@/context/ThemeContext";

export default function SignupPage() {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const [shopName, setShopName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stateName, setStateName] = useState("Kerala");
  const [serviceType, setServiceType] = useState("Citizen Service Center / CSC");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file for the business logo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setLogoUrl(canvas.toDataURL("image/png", 0.85));
        } else if (typeof reader.result === "string") {
          setLogoUrl(reader.result);
        }
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const normalizedShopName = shopName.trim().toUpperCase();
    if (!normalizedShopName) {
      setError("Please enter your Shop / Center Name.");
      return;
    }
    if (!ownerName.trim()) {
      setError("Please enter the Owner's Full Name.");
      return;
    }
    if (!phone.trim() || phone.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      let authUserId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `00000000-0000-4000-8000-${Date.now().toString(16).padStart(12, "0")}`;

      let hasActiveSession = false;

      // 1. Sign up user in Supabase Auth (if connected)
      try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              full_name: ownerName.trim(),
              phone: phone.trim(),
              shop_name: normalizedShopName,
              logo_url: logoUrl || undefined,
              state: stateName,
              service_type: serviceType,
            },
          },
        });

        if (authError) {
          setError(authError.message || "Registration failed. Please try again.");
          return;
        }
        if (authData?.user?.id) {
          authUserId = authData.user.id;
        }
        if (authData?.session) {
          hasActiveSession = true;
        }
      } catch (authErr) {
        console.warn("Supabase auth offline fallback:", authErr);
      }

      // 2. Initialize 14-day full free trial in subscription service & Super Admin registry
      const now = new Date();
      const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

      const newSub: TenantSubscription = {
        id: authUserId,
        shop_name: normalizedShopName,
        owner_name: ownerName.trim(),
        owner_phone: phone.trim(),
        owner_email: email.trim(),
        state: stateName,
        plan: "trial",
        status: "trial",
        trial_ends_at: trialEnd,
        subscription_expires_at: trialEnd,
        is_locked: false,
        created_at: now.toISOString(),
      };

      saveTenantSubscription(newSub);

      // 3. Store tenant profile only if an active session exists (avoids leaking unconfirmed signup profile into other accounts)
      if (typeof window !== "undefined" && hasActiveSession) {
        const tenantProfile = {
          id: authUserId,
          name: normalizedShopName,
          logoUrl: logoUrl || "",
          owner: ownerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          state: stateName,
          serviceType,
          plan: "trial",
          trialDaysLeft: 14,
        };
        localStorage.setItem("denbooks_current_tenant", JSON.stringify(tenantProfile));
        document.cookie = "dd_admin_session=1; path=/; max-age=86400; SameSite=Lax";
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to create center account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`relative flex min-h-screen items-center justify-center px-4 py-12 transition-colors ${
        isDark ? "bg-[#09090b] text-zinc-100" : "bg-[#f8fafc] text-slate-900"
      }`}
    >
      <div className="relative w-full max-w-md">
        {/* Top bar with Theme Switcher */}
        <div className="flex justify-end mb-3">
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition border cursor-pointer ${
              isDark
                ? "bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
            }`}
          >
            {isDark ? (
              <>
                <Sun size={13} className="text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon size={13} className="text-slate-600" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        <div
          className={`rounded-xl border p-8 shadow-sm transition-all ${
            isDark
              ? "border-zinc-800 bg-zinc-900"
              : "border-slate-200 bg-white"
          }`}
        >
          {/* Header */}
          <div className="text-center">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-2 group">
              <img
                src="/navbar-logo.png"
                alt="DenBooks Logo"
                className="h-10 w-10 rounded-lg border border-slate-200 dark:border-zinc-700 object-cover"
              />
              <span className={`text-xl font-black ${isDark ? "text-white" : "text-slate-950"}`}>
                DenBooks
              </span>
            </Link>
            <h1 className={`mt-2 text-xl font-black ${isDark ? "text-white" : "text-slate-950"}`}>
              Register Your Center
            </h1>
            <p className={`mt-1 text-xs ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              Start your 14-day free trial. No credit card required.
            </p>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-6 space-y-3.5">
            <div>
              <label
                className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Shop / CSC Center Name
              </label>
              <div className="relative">
                <Store size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="E.G. DIGITAL DEN CENTER"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value.toUpperCase())}
                  className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs uppercase outline-none focus:border-cyan-400 transition ${
                    isDark
                      ? "border-slate-700/80 bg-slate-900/90 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Business Logo <span className="font-normal normal-case text-slate-400">(Optional)</span>
              </label>
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <div className="relative h-11 w-11 shrink-0 rounded-xl overflow-hidden border border-slate-300 dark:border-zinc-700 bg-white">
                    <img src={logoUrl} alt="Business Logo Preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setLogoUrl("")}
                      aria-label="Remove business logo"
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white shadow-xs"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dashed ${
                      isDark ? "border-zinc-700 bg-zinc-900 text-zinc-500" : "border-slate-300 bg-slate-50 text-slate-400"
                    }`}
                  >
                    <Store size={16} />
                  </div>
                )}
                <label
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer transition ${
                    isDark
                      ? "border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                      : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Upload size={14} />
                  <span>{logoUrl ? "Change Logo" : "Upload Logo (PNG / JPG)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div>
              <label
                className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Service Type / Shop Category
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none focus:border-cyan-400 transition ${
                  isDark
                    ? "border-zinc-700 bg-zinc-900 text-zinc-100"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                <option value="Citizen Service Center / CSC">Citizen Service Center / CSC</option>
                <option value="Akshaya Center">Akshaya Center</option>
                <option value="DTP / Printing / Xerox">DTP / Printing / Xerox</option>
                <option value="Cyber Cafe / Online Services">Cyber Cafe / Online Services</option>
                <option value="Mobile / Electronics Shop">Mobile / Electronics Shop</option>
                <option value="General Retail / Other">General Retail / Other</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  Owner Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none focus:border-cyan-400 transition ${
                    isDark
                      ? "border-slate-700/80 bg-slate-900/90 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />
              </div>
              <div>
                <label
                  className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  State / Region
                </label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-xs outline-none focus:border-cyan-400 transition cursor-pointer ${
                    isDark
                      ? "border-slate-700/80 bg-slate-900/90 text-white"
                      : "border-slate-300 bg-slate-50 text-slate-900"
                  }`}
                >
                  <option value="Kerala">Kerala</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Other">Other States</option>
                </select>
              </div>
            </div>

            <div>
              <label
                className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Mobile Number
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs outline-none focus:border-cyan-400 transition ${
                    isDark
                      ? "border-slate-700/80 bg-slate-900/90 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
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
                  className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs outline-none focus:border-cyan-400 transition ${
                    isDark
                      ? "border-slate-700/80 bg-slate-900/90 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                className={`text-[11px] font-semibold uppercase tracking-wider block mb-1 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Create Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs outline-none focus:border-cyan-400 transition ${
                    isDark
                      ? "border-slate-700/80 bg-slate-900/90 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 py-3 text-xs font-black text-slate-950 hover:brightness-110 transition shadow-lg shadow-cyan-400/25 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? "Creating Center Workspace..." : "Create My Center Account"}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          <div
            className={`mt-6 rounded-xl border p-3 text-[10.5px] leading-relaxed text-center ${
              isDark
                ? "border-slate-800 bg-slate-900/60 text-slate-400"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            <b>Statutory Notice:</b> DenBooks is an independent commercial utility software developed by SRB Studios. It is not affiliated with, authorized by, sponsored by, or endorsed by CSC e-Governance Services India Limited, Akshaya State Project, e-Mitra, Jan Seva Kendra, or any Central/State Government department.
          </div>

          <div className="mt-4 text-center text-xs text-slate-400">
            Already registered?{" "}
            <Link href="/login" className="font-bold text-cyan-500 hover:underline">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
