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
    <div className="min-h-screen w-full grid md:grid-cols-12 bg-[#f2f4fc] dark:bg-[#0b1026] text-slate-900 dark:text-white font-sans antialiased">
      {/* LEFT PANEL: Deep Indigo Brand Showcase */}
      <aside
        className="keep-gradient relative hidden md:flex md:col-span-5 lg:col-span-5 xl:col-span-6 flex-col justify-between overflow-hidden p-10 lg:p-12 xl:p-16 text-white keep-white"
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

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl xl:text-[3rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-white keep-white">
            Start Your
            <br />
            <span className="relative inline-block text-[#a5b4fc]">
              14-Day Trial
              <svg
                viewBox="0 0 220 12"
                className="absolute -bottom-1.5 left-0 w-full h-3 text-[#7c3aed]"
                fill="none"
              >
                <path
                  d="M2 9C65 2 155 2 218 7"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-base leading-relaxed text-indigo-100 keep-white">
            Set up your center in under 2 minutes with fee-isolated daybook, portal wallets, and thermal receipts.
          </p>

          <ul className="space-y-3 pt-1 text-sm font-medium text-white keep-white">
            <li className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1e3a8a] text-xs font-bold">✓</span>
              <span className="text-white keep-white">Separate Govt fees &amp; real shop profit</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1e3a8a] text-xs font-bold">✓</span>
              <span className="text-white keep-white">58mm &amp; 80mm thermal POS receipts</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1e3a8a] text-xs font-bold">✓</span>
              <span className="text-white keep-white">Staff PIN isolation &amp; shift drawer</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 text-xs keep-white" style={{ color: "rgba(224, 231, 255, 0.85)" }}>
          © {new Date().getFullYear()} DenBooks · Accounting for Citizen Service Centers
        </div>
      </aside>

      {/* RIGHT PANEL: Floating Signup Card */}
      <main className="relative md:col-span-7 lg:col-span-7 xl:col-span-6 flex flex-col justify-center items-center px-4 py-12 sm:px-8 overflow-y-auto">
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition"
          >
            &larr; Back to Home
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition border cursor-pointer ${
              isDark
                ? "bg-[#111736] border-indigo-800 text-slate-200 hover:bg-indigo-950"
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
                <Moon size={13} className="text-indigo-600" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        <div className="relative z-10 w-full max-w-md mt-4">
          <div className="rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 sm:p-8 shadow-[0_24px_60px_rgba(37,43,104,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-all">
            {/* Header */}
            <div className="text-center">
              <Link href="/" className="inline-flex items-center gap-2.5 mb-1 group">
                <img
                  src="/navbar-logo.png"
                  alt="DenBooks Logo"
                  className="h-10 w-10 rounded-xl object-cover shadow-md"
                />
                <span className="text-xl font-extrabold text-slate-950 dark:text-white">
                  DenBooks
                </span>
              </Link>
              <h1 className="mt-2 text-xl font-extrabold text-slate-950 dark:text-white">
                Register Your Center
              </h1>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Start your 14-day free trial.
              </p>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 pl-10 pr-4 py-2.5 text-xs uppercase text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
                  Business Logo <span className="font-normal normal-case text-slate-400">(Optional)</span>
                </label>
                <div className="flex items-center gap-3">
                  {logoUrl ? (
                    <div className="relative h-11 w-11 shrink-0 rounded-xl overflow-hidden border border-slate-300 dark:border-indigo-700 bg-white">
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
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-indigo-800 bg-slate-50 dark:bg-indigo-950/40 text-slate-400">
                      <Store size={16} />
                    </div>
                  )}
                  <label className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/40 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer transition">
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
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
                  Service Type / Shop Category
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs text-slate-950 dark:text-white outline-none focus:border-indigo-500 transition"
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
                  <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
                    State / Region
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 px-3 py-2.5 text-xs text-slate-950 dark:text-white outline-none focus:border-indigo-500 transition cursor-pointer"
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
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 pl-10 pr-4 py-2.5 text-xs text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 pl-10 pr-4 py-2.5 text-xs text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider block mb-1 text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50/70 dark:bg-indigo-950/50 pl-10 pr-4 py-2.5 text-xs text-slate-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="keep-gradient w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] py-3 text-xs font-bold text-white keep-white hover:brightness-110 transition shadow-[0_10px_24px_rgba(79,70,229,0.32)] disabled:opacity-50 cursor-pointer"
              >
                <span className="text-white keep-white">
                  {loading ? "Creating Center Workspace..." : "Create My Center Account"}
                </span>
                <ArrowRight size={15} className="text-white keep-white" />
              </button>
            </form>

            <div className="mt-5 rounded-xl border border-slate-200 dark:border-indigo-900/60 bg-slate-50 dark:bg-indigo-950/40 p-3 text-[10.5px] leading-relaxed text-center text-slate-500 dark:text-slate-400">
              <b>Statutory Notice:</b> DenBooks is an independent commercial utility software developed by SRB Studios. It is not affiliated with, authorized by, sponsored by, or endorsed by CSC e-Governance Services India Limited, Akshaya State Project, e-Mitra, Jan Seva Kendra, or any Central/State Government department.
            </div>

            <div className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Already registered?{" "}
              <Link href="/login" className="font-bold text-[#5b3ff5] dark:text-indigo-300 hover:underline">
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
