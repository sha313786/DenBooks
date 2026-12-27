"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import {
  ShieldCheck,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  AlertTriangle,
  Search,
  RefreshCw,
  ArrowLeft,
  Sparkles,
  Phone,
  User,
  Building,
  CreditCard,
  Sliders,
  Check,
  X,
  ExternalLink,
  MessageSquare,
  QrCode,
  DollarSign,
  ChevronRight,
  ShieldAlert,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Mail,
  LogOut,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { isAdminEmail } from "@/lib/admin-auth";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { triggerGlobalLoader, stopGlobalLoader } from "@/components/GlobalTransitionLoader";
import {
  TenantSubscription,
  PaymentSubmission,
  SubscriptionPlan,
  SuperAdminConfig,
  getAllTenantsSubscription,
  getAllPaymentSubmissions,
  approvePaymentSubmission,
  rejectPaymentSubmission,
  extendTenantSubscription,
  revokeTenantPlan,
  toggleTenantLock,
  getSuperAdminConfig,
  saveSuperAdminConfig,
  getDaysRemaining,
  deleteTenantSubscription,
  purgeAllSampleTenants,
  generateUpiUri,
  generateQrCodeImageUrl,
} from "@/lib/services/subscription.service";

export default function SuperAdminPage() {
  // Authentication & Access State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("digitalden4152@gmail.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [pinError, setPinError] = useState("");
  const [showPin, setShowPin] = useState(false);

  // Data State
  const [tenants, setTenants] = useState<TenantSubscription[]>([]);
  const [submissions, setSubmissions] = useState<PaymentSubmission[]>([]);
  const [config, setConfig] = useState<SuperAdminConfig>(getSuperAdminConfig());
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  // Filters & Tabs
  const [activeTab, setActiveTab] = useState<"pending" | "tenants" | "settings">("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Config Form State
  const [configUpiId, setConfigUpiId] = useState("");
  const [configPayee, setConfigPayee] = useState("");
  const [configStarterMonthly, setConfigStarterMonthly] = useState("199");
  const [configStarterYearly, setConfigStarterYearly] = useState("1499");
  const [configProMonthly, setConfigProMonthly] = useState("349");
  const [configProYearly, setConfigProYearly] = useState("2499");
  const [configMultiMonthly, setConfigMultiMonthly] = useState("699");
  const [configMultiYearly, setConfigMultiYearly] = useState("4999");
  const [configWa, setConfigWa] = useState("");
  const [configPin, setConfigPin] = useState("9999");
  const [configCompanyName, setConfigCompanyName] = useState("SRB Studios");
  const [configCompanyAddress, setConfigCompanyAddress] = useState("SRB Studios, Kerala, India");
  const [configSupportEmail, setConfigSupportEmail] = useState("support@denbooks.in");
  const [savedSettingsSuccess, setSavedSettingsSuccess] = useState(false);
  const [copiedUtr, setCopiedUtr] = useState<string | null>(null);

  // Usability & Validation State
  const [showTestQr, setShowTestQr] = useState(false);
  const [testQrAmount, setTestAmount] = useState(1);
  const [upiValidationError, setUpiValidationError] = useState("");

  // Helpers
  function calculateDiscount(monthlyStr: string, yearlyStr: string) {
    const m = Number(monthlyStr) || 0;
    const y = Number(yearlyStr) || 0;
    if (m <= 0 || y <= 0) return { percent: 0, effectiveMo: 0, savedYr: 0 };
    const annualAtMonthlyRate = m * 12;
    const savedYr = annualAtMonthlyRate - y;
    const percent = Math.round((savedYr / annualAtMonthlyRate) * 100);
    const effectiveMo = Math.round(y / 12);
    return { percent, effectiveMo, savedYr };
  }

  function validateUpiFormat(upi: string): boolean {
    return /^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z0-9.\-_]{2,64}$/.test(upi.trim());
  }

  // Check Supabase Auth session & admin allowlist
  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!mounted) return;
        if (user && isAdminEmail(user.email)) {
          setIsAuthenticated(true);
          setAdminEmail(user.email || "");
          setPinError("");
        } else {
          setIsAuthenticated(false);
          setAdminEmail(user?.email || "");
        }
      } catch {
        if (mounted) {
          setIsAuthenticated(false);
        }
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const user = session?.user;
      if (user && isAdminEmail(user.email)) {
        setIsAuthenticated(true);
        setAdminEmail(user.email || "");
        setPinError("");
      } else {
        setIsAuthenticated(false);
        setAdminEmail(user?.email || "");
      }
    });

    const currentCfg = getSuperAdminConfig();
    setConfig(currentCfg);
    setConfigUpiId(currentCfg.upi_id);
    setConfigPayee(currentCfg.payee_name);
    setConfigStarterMonthly(String(currentCfg.starter_monthly_price || 199));
    setConfigStarterYearly(String(currentCfg.starter_yearly_price || 1499));
    setConfigProMonthly(String(currentCfg.pro_monthly_price || 349));
    setConfigProYearly(String(currentCfg.pro_yearly_price || 2499));
    setConfigMultiMonthly(String(currentCfg.multi_monthly_price || 699));
    setConfigMultiYearly(String(currentCfg.multi_yearly_price || 4999));
    
    // Clean raw phone to 10 digits for locked +91 prefix
    const rawWa = currentCfg.whatsapp_number || "";
    const cleanWaDigits = rawWa.replace(/^\+?91/, "").replace(/\D/g, "").slice(0, 10);
    setConfigWa(cleanWaDigits);

    setConfigPin(currentCfg.master_pin);
    setConfigCompanyName(currentCfg.company_name || "SRB Studios");
    setConfigCompanyAddress(currentCfg.company_address || "SRB Studios, Kerala, India");
    setConfigSupportEmail(currentCfg.support_email || "support@denbooks.in");

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch tenants and submissions
  async function loadData() {
    setLoading(true);
    try {
      purgeAllSampleTenants();
      const [tList, sList] = await Promise.all([
        getAllTenantsSubscription(),
        getAllPaymentSubmissions(),
      ]);
      setTenants(tList);
      setSubmissions(sList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setPinError("");

    const trimmedEmail = loginEmail.trim().toLowerCase();
    if (!isAdminEmail(trimmedEmail)) {
      setPinError("Access denied. Only the authorized admin email can sign in here.");
      return;
    }

    setLoginLoading(true);
    triggerGlobalLoader("Signing in...");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: loginPassword,
      });

      if (error) {
        throw error;
      }

      if (!isAdminEmail(data.user?.email)) {
        await supabase.auth.signOut();
        setPinError("Access denied. This account is not an authorized Super Admin.");
        return;
      }

      setIsAuthenticated(true);
      setAdminEmail(data.user?.email || trimmedEmail);
      setLoginPassword("");
      stopGlobalLoader();
    } catch (err: unknown) {
      stopGlobalLoader();
      const msg = err instanceof Error ? err.message : "Failed to sign in with Supabase.";
      setPinError(msg);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    triggerGlobalLoader("Signing out...");
    await supabase.auth.signOut();
    if (typeof document !== "undefined") {
      document.cookie = "dd_admin_session=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "dd_staff_session=; path=/; max-age=0; SameSite=Lax";
      try {
        localStorage.removeItem("dd_staff_session_v2");
        localStorage.removeItem("dd_staff_session_v1");
      } catch {}
    }
    setIsAuthenticated(false);
    setAdminEmail("");
    setLoginPassword("");
    stopGlobalLoader();
  }

  function notify(msg: string) {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(""), 3000);
  }

  // --- ACTIONS ---

  async function handleApprove(submissionId: string, days?: number) {
    const res = await approvePaymentSubmission(submissionId, days);
    if (res.success) {
      notify(`Payment approved! Added ${days || 30} days subscription to tenant.`);
      loadData();
    }
  }

  async function handleReject(submissionId: string) {
    const reason = prompt("Enter rejection reason (e.g., UTR not matching bank statement):");
    if (reason === null) return;
    const ok = await rejectPaymentSubmission(submissionId, reason || "Invalid UTR");
    if (ok) {
      notify("Payment submission rejected.");
      loadData();
    }
  }

  async function handleExtendTenant(tenantId: string, days: number, planName: SubscriptionPlan = "monthly") {
    const updated = await extendTenantSubscription(tenantId, days, planName);
    notify(`Extended ${updated.shop_name} by +${days} days! (Status: Active)`);
    loadData();
  }

  async function handleRevokePlan(tenant: TenantSubscription, daysToRemove?: number) {
    const msg = daysToRemove
      ? `Deduct ${daysToRemove} days from "${tenant.shop_name}"?`
      : `Remove the active plan from "${tenant.shop_name}" and revert to Expired/Locked?`;
    if (typeof window !== "undefined" && !window.confirm(msg)) return;
    await revokeTenantPlan(tenant.id, daysToRemove);
    notify(
      daysToRemove
        ? `Deducted ${daysToRemove} days from ${tenant.shop_name}.`
        : `Plan removed from ${tenant.shop_name} (Expired/Locked).`
    );
    loadData();
  }

  async function handleToggleLock(tenant: TenantSubscription) {
    const shouldLock = !tenant.is_locked;
    const reason = shouldLock ? "Account locked by Super Admin due to overdue subscription." : undefined;
    await toggleTenantLock(tenant.id, shouldLock, reason);
    notify(`Center ${tenant.shop_name} is now ${shouldLock ? "LOCKED" : "UNLOCKED"}!`);
    loadData();
  }

  async function handleDeleteTenant(tenant: TenantSubscription) {
    if (typeof window !== "undefined") {
      const confirmDelete = window.confirm(
        `Are you sure you want to permanently delete/remove center "${tenant.shop_name}"?`
      );
      if (!confirmDelete) return;
    }
    await deleteTenantSubscription(tenant.id);
    notify(`Center "${tenant.shop_name}" removed.`);
    loadData();
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const cleanUpi = configUpiId.trim();
    if (!validateUpiFormat(cleanUpi)) {
      setUpiValidationError("UPI ID must follow username@bank or merchant@upi format (e.g. yourname@ybl or shop@okaxis).");
      notify("Please enter a valid official receiving UPI ID format.");
      return;
    }
    setUpiValidationError("");

    const starterMo = Number(configStarterMonthly) || 199;
    const starterYr = Number(configStarterYearly) || 1499;
    const proMo = Number(configProMonthly) || 349;
    const proYr = Number(configProYearly) || 2499;
    const multiMo = Number(configMultiMonthly) || 699;
    const multiYr = Number(configMultiYearly) || 4999;

    const cleanDigits = configWa.replace(/\D/g, "").slice(0, 10);
    const formattedWa = cleanDigits ? `+91${cleanDigits}` : "";

    const updated = saveSuperAdminConfig({
      upi_id: cleanUpi,
      payee_name: configPayee.trim() || "DenBooks",
      company_name: configCompanyName.trim() || "SRB Studios",
      company_address: configCompanyAddress.trim() || "SRB Studios, Kerala, India",
      support_email: configSupportEmail.trim() || "support@denbooks.in",
      starter_monthly_price: starterMo,
      starter_yearly_price: starterYr,
      pro_monthly_price: proMo,
      pro_yearly_price: proYr,
      multi_monthly_price: multiMo,
      multi_yearly_price: multiYr,
      monthly_price: starterMo,
      yearly_price: starterYr,
      whatsapp_number: formattedWa,
      master_pin: configPin.trim() || "9999",
    });
    setConfig(updated);
    setSavedSettingsSuccess(true);
    notify("Super Admin payment and master settings updated successfully!");
    setTimeout(() => setSavedSettingsSuccess(false), 5000);
  }

  function copyText(txt: string, id: string) {
    navigator.clipboard.writeText(txt);
    setCopiedUtr(id);
    setTimeout(() => setCopiedUtr(null), 2000);
  }

  // Filtered lists
  const pendingSubmissions = submissions.filter((s) => s.status === "pending");

  const filteredTenants = tenants.filter((t) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      t.shop_name.toLowerCase().includes(q) ||
      t.owner_name.toLowerCase().includes(q) ||
      t.owner_phone.includes(q) ||
      t.state.toLowerCase().includes(q) ||
      (t.last_payment_utr && t.last_payment_utr.includes(q));

    let matchesStatus = true;
    if (statusFilter === "active") matchesStatus = t.status === "active" && !t.is_locked;
    else if (statusFilter === "trial") matchesStatus = t.status === "trial" && !t.is_locked;
    else if (statusFilter === "expired") matchesStatus = t.status === "expired";
    else if (statusFilter === "locked") matchesStatus = t.is_locked;

    return matchesQuery && matchesStatus;
  });

  // KPI Calculations
  const totalTenants = tenants.length;
  const activeCount = tenants.filter((t) => t.status === "active" && !t.is_locked).length;
  const trialCount = tenants.filter((t) => t.status === "trial" && !t.is_locked).length;
  const lockedCount = tenants.filter((t) => t.is_locked || t.status === "expired").length;

  // --- LOGIN GATEWAY ---
  if (checkingAuth) {
    return <LoadingSpinner fullScreen label="Verifying admin session..." />;
  }

  if (!isAuthenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#f8fafc] dark:bg-[#09090b] px-4 py-12 text-slate-900 dark:text-zinc-100 font-sans">
        <div className="relative w-full max-w-md">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
            <div className="text-center mb-6">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 mb-3 shadow-lg shadow-cyan-400/10">
                <ShieldCheck size={28} />
              </div>
              <h1 className="text-xl font-black tracking-tight text-white">Super Admin Control Hub</h1>
              <p className="text-xs text-slate-400 mt-1">Authorized Admin Sign In (Supabase Auth)</p>
            </div>

            {adminEmail && !isAdminEmail(adminEmail) && (
              <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
                <span>Signed in as {adminEmail} (not authorized for Super Admin).</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="shrink-0 rounded-lg border border-amber-400/30 px-2 py-1 text-[11px] font-semibold hover:bg-amber-500/20"
                >
                  Sign Out
                </button>
              </div>
            )}

            {pinError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertTriangle size={15} className="shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <Mail size={14} className="text-cyan-400" />
                  <span>Admin Email</span>
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="digitalden4152@gmail.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <KeyRound size={14} className="text-cyan-400" />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showPin ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter Supabase password"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition shadow-xs"
              >
                <ShieldCheck size={16} />
                <span>{loginLoading ? "Signing in..." : "Sign In to Master Dashboard"}</span>
              </button>

              <div className="pt-2 text-center">
                <Link
                  href="/dashboard"
                  className="text-xs text-slate-400 hover:text-cyan-400 transition inline-flex items-center gap-1"
                >
                  <ArrowLeft size={13} />
                  <span>Return to Shop Dashboard</span>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED SUPER ADMIN DASHBOARD ---
  return (
    <div className="min-h-screen bg-[#f2f4fc] dark:bg-[#0b1026] text-slate-900 dark:text-slate-100 flex flex-col font-sans">
      {/* Top Super Header */}
      <header
        className="keep-gradient keep-white border-b border-indigo-900/40 px-4 md:px-6 py-3 sticky top-0 z-40 shadow-md shadow-indigo-950/15 flex flex-wrap items-center justify-between gap-3"
        style={{ background: "linear-gradient(135deg, #0d1440 0%, #182369 100%)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="keep-gradient keep-white flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 shadow-md"
            style={{ background: "linear-gradient(135deg, #6d4aff 0%, #3b82f6 100%)", color: "#ffffff" }}
          >
            <ShieldCheck size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="keep-white text-base font-extrabold tracking-tight" style={{ color: "#ffffff" }}>DenBooks Super Admin</h1>
              <span
                className="keep-gradient keep-white rounded-md bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-bold"
                style={{ color: "#e0e7ff" }}
              >
                Master Portal
              </span>
            </div>
            <p className="keep-white text-[11px]" style={{ color: "rgba(224, 231, 255, 0.78)" }}>
              Razorpay Subscriptions &bull; Tenant Lockouts &bull; Center Lifecycles
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="keep-gradient keep-white inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 transition"
            style={{ color: "#ffffff" }}
          >
            <RefreshCw size={13} className={loading ? "animate-spin text-indigo-200" : ""} />
            <span>Refresh</span>
          </button>

          <Link
            href="/dashboard"
            className="keep-gradient keep-white inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 transition"
            style={{ color: "#e0e7ff" }}
          >
            <ArrowLeft size={13} />
            <span>Shop Panel</span>
          </Link>

          <ThemeToggle />

          <button
            type="button"
            onClick={handleLogout}
            className="keep-gradient keep-white inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/30 transition"
            style={{ color: "#fecdd3" }}
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full space-y-6">
        {/* Flash Action Banner */}
        {actionMessage && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-300 animate-fadeIn shadow-lg">
            <CheckCircle2 size={16} />
            <span className="font-semibold">{actionMessage}</span>
          </div>
        )}

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.06)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Total Centers</span>
              <Building size={16} className="text-[#5b3ff5] dark:text-indigo-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{totalTenants}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">All registered</span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/40 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Active Paid</span>
              <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-black text-emerald-800 dark:text-emerald-300">{activeCount}</span>
              <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">Monthly / Yearly</span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/40 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">In 14d Trial</span>
              <Clock size={16} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-black text-amber-800 dark:text-amber-300">{trialCount}</span>
              <span className="text-[11px] text-amber-700/80 dark:text-amber-400/80">Exploring</span>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/40 bg-rose-50/70 dark:bg-rose-950/20 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-400">Locked / Expired</span>
              <ShieldAlert size={16} className="text-rose-600 dark:text-rose-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-black text-rose-800 dark:text-rose-300">{lockedCount}</span>
              <span className="text-[11px] text-rose-700/80 dark:text-rose-400/80">Access frozen</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] rounded-2xl p-1.5 gap-1.5 overflow-x-auto shadow-[0_8px_24px_rgba(37,43,104,0.06)]">
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap ${
              activeTab === "pending"
                ? "keep-gradient keep-white shadow-sm shadow-indigo-500/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-indigo-950/60"
            }`}
            style={activeTab === "pending" ? { background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)", color: "#ffffff" } : undefined}
          >
            <CreditCard size={14} />
            <span>Razorpay &amp; Payments</span>
            {pendingSubmissions.length > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                activeTab === "pending" ? "bg-white/25 keep-white" : "bg-amber-400 text-slate-950"
              }`}>
                {pendingSubmissions.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("tenants")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap ${
              activeTab === "tenants"
                ? "keep-gradient keep-white shadow-sm shadow-indigo-500/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-indigo-950/60"
            }`}
            style={activeTab === "tenants" ? { background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)", color: "#ffffff" } : undefined}
          >
            <Building size={14} />
            <span>All Centers &amp; Control</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              activeTab === "tenants" ? "bg-white/25 keep-white" : "bg-slate-100 dark:bg-indigo-950 text-slate-700 dark:text-slate-300"
            }`}>
              {tenants.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap ${
              activeTab === "settings"
                ? "keep-gradient keep-white shadow-sm shadow-indigo-500/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-indigo-950/60"
            }`}
            style={activeTab === "settings" ? { background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)", color: "#ffffff" } : undefined}
          >
            <Sliders size={14} />
            <span>Plans &amp; Gateway Settings</span>
          </button>
        </div>

        {/* TAB 1: RAZORPAY & PAYMENTS */}
        {activeTab === "pending" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard size={16} className="text-[#5b3ff5] dark:text-indigo-400" />
                  <span>Razorpay Auto-Verified Payments</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  All new subscriptions are processed automatically via Razorpay Standard Checkout (UPI, Cards, NetBanking) with instant HMAC-SHA256 activation.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1.5 rounded-xl">
                <CheckCircle2 size={13} />
                <span>Razorpay Checkout Active</span>
              </span>
            </div>

            {pendingSubmissions.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] p-12 text-center shadow-[0_8px_24px_rgba(37,43,104,0.06)]">
                <CheckCircle2 size={38} className="mx-auto text-emerald-500 mb-3" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Pending Manual Reviews</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  Subscription payments are now verified and activated automatically through Razorpay. Check the <span className="font-semibold text-[#5b3ff5] dark:text-indigo-300">All Centers &amp; Control</span> tab to view active plans and expiry dates.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingSubmissions.map((sub) => {
                  const subDate = new Date(sub.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const isYearly = sub.plan === "yearly";

                  return (
                    <div
                      key={sub.id}
                      className="rounded-2xl border border-amber-500/30 bg-[#0e172a] p-5 shadow-lg relative flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-black text-white">{sub.shop_name}</h3>
                              <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                Pending
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                              <span>{sub.owner_name}</span> &bull;
                              <a
                                href={`https://wa.me/91${sub.owner_phone}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-400 hover:underline flex items-center gap-1 font-mono"
                              >
                                <Phone size={11} /> {sub.owner_phone}
                              </a>
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="font-mono text-base font-black text-emerald-400">
                              ₹{sub.amount}
                            </span>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                              {sub.plan} Plan
                            </div>
                          </div>
                        </div>

                        {/* UTR Details Box */}
                        <div className="rounded-xl border border-slate-800 bg-[#090e1a] p-3 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-400">12-Digit UTR Number:</span>
                            <button
                              type="button"
                              onClick={() => copyText(sub.utr_number, sub.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-cyan-400 hover:text-cyan-300"
                            >
                              {copiedUtr === sub.id ? <Check size={12} /> : <Copy size={12} />}
                              <span>{copiedUtr === sub.id ? "Copied" : "Copy UTR"}</span>
                            </button>
                          </div>
                          <div className="font-mono text-base font-black text-amber-300 tracking-wider">
                            {sub.utr_number}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                            <span>Submitted: {subDate}</span>
                            {sub.notes && <span className="text-slate-400 italic">"{sub.notes}"</span>}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleApprove(sub.id, isYearly ? 365 : 30)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition shadow-sm"
                        >
                          <CheckCircle2 size={14} />
                          <span>Approve (+{isYearly ? "365" : "30"} Days)</span>
                        </button>

                        <a
                          href={`https://wa.me/91${sub.owner_phone}?text=${encodeURIComponent(
                            `Hello ${sub.owner_name}, regarding your DenBooks subscription payment of ₹${sub.amount} (UTR: ${sub.utr_number})...`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-2 text-teal-300 hover:bg-teal-500/20 transition"
                          title="Chat with center owner on WhatsApp"
                        >
                          <MessageSquare size={15} />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleReject(sub.id)}
                          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALL CENTERS MASTER CONTROL */}
        {activeTab === "tenants" && (
          <div className="space-y-4">
            {/* Search & Filter Header */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by center, owner, phone, or state..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {["all", "active", "trial", "expired", "locked"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      statusFilter === st
                        ? "bg-slate-700 text-white border border-slate-600"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Centers Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0d1424] shadow-md">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-[#111a2f] text-slate-400 font-semibold">
                  <tr>
                    <th className="px-4 py-3">Center & Owner</th>
                    <th className="px-4 py-3">Contact & State</th>
                    <th className="px-4 py-3">Plan & Status</th>
                    <th className="px-4 py-3">Expires In</th>
                    <th className="px-4 py-3">Lock State</th>
                    <th className="px-4 py-3 text-right">Master Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredTenants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center">
                        <div className="max-w-md mx-auto space-y-2">
                          <div className="mx-auto w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                            <Building size={20} />
                          </div>
                          <p className="text-sm font-bold text-slate-200">No Centers Registered</p>
                          <p className="text-xs text-slate-500">
                            Sample and demo centers have been removed. When centers sign up, their real subscriptions, live activity, and access controls will appear here.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTenants.map((t) => {
                      const daysLeft = getDaysRemaining(t.subscription_expires_at);
                      const isExpired = daysLeft <= 0;
                      const expiryFormatted = new Date(t.subscription_expires_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      });

                      return (
                        <tr key={t.id} className="hover:bg-slate-800/30 transition">
                          {/* Center & Owner */}
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-white">{t.shop_name}</div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <User size={11} className="text-cyan-400" />
                              <span>{t.owner_name}</span>
                            </div>
                          </td>

                          {/* Contact & State */}
                          <td className="px-4 py-3.5">
                            <div className="font-mono text-slate-300">{t.owner_phone}</div>
                            <div className="text-[11px] text-slate-400">{t.state}</div>
                          </td>

                          {/* Plan & Status */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${
                                t.plan === "yearly"
                                  ? "bg-purple-950 text-purple-300 border border-purple-800"
                                  : t.plan === "monthly"
                                  ? "bg-cyan-950 text-cyan-300 border border-cyan-800"
                                  : "bg-slate-800 text-slate-300 border border-slate-700"
                              }`}>
                                {t.plan}
                              </span>

                              {t.is_locked ? (
                                <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] font-bold text-rose-300 flex items-center gap-1">
                                  <Lock size={10} /> Locked
                                </span>
                              ) : isExpired ? (
                                <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                                  Expired
                                </span>
                              ) : t.status === "trial" ? (
                                <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                  Trial ({daysLeft}d left)
                                </span>
                              ) : (
                                <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                                  <Check size={10} /> Active
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Expiry Date */}
                          <td className="px-4 py-3.5 font-mono">
                            <div className={isExpired ? "text-rose-400 font-bold" : "text-slate-300"}>
                              {expiryFormatted}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {isExpired ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days remaining`}
                            </div>
                          </td>

                          {/* Lock State Toggle */}
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => handleToggleLock(t)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold border transition ${
                                t.is_locked
                                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30"
                                  : "bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white"
                              }`}
                              title={t.is_locked ? "Click to unlock this center" : "Click to freeze / lock this center"}
                            >
                              {t.is_locked ? <Lock size={12} className="text-rose-400" /> : <Unlock size={12} className="text-emerald-400" />}
                              <span>{t.is_locked ? "Locked" : "Unlocked"}</span>
                            </button>
                          </td>

                          {/* Quick Actions */}
                          <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleExtendTenant(t.id, 30, "monthly")}
                              className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-[11px] font-bold text-cyan-300 hover:bg-cyan-500/20 transition cursor-pointer"
                              title="Add 30 days subscription and unlock"
                            >
                              +30 Days
                            </button>

                            <button
                              type="button"
                              onClick={() => handleExtendTenant(t.id, 365, "yearly")}
                              className="rounded-lg border border-purple-500/40 bg-purple-500/10 px-2 py-1 text-[11px] font-bold text-purple-300 hover:bg-purple-500/20 transition cursor-pointer"
                              title="Add 365 days annual subscription and unlock"
                            >
                              +1 Year
                            </button>

                            <button
                              type="button"
                              onClick={() => handleExtendTenant(t.id, 7, t.plan)}
                              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/20 transition cursor-pointer"
                              title="Add 7 days trial grace period"
                            >
                              +7d Trial
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRevokePlan(t, 30)}
                              className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-2 py-1 text-[11px] font-bold text-orange-300 hover:bg-orange-500/20 transition cursor-pointer"
                              title="Deduct 30 accidentally added days (Super Admin only)"
                            >
                              -30d
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRevokePlan(t)}
                              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[11px] font-bold text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
                              title="Remove plan and reset to Expired/Locked (Super Admin only)"
                            >
                              Remove Plan
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteTenant(t)}
                              className="inline-flex items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition align-middle cursor-pointer"
                              title="Delete / Remove center"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PAYMENT & PRICING CONFIG */}
        {activeTab === "settings" && (() => {
          const starterDiscount = calculateDiscount(configStarterMonthly, configStarterYearly);
          const proDiscount = calculateDiscount(configProMonthly, configProYearly);
          const multiDiscount = calculateDiscount(configMultiMonthly, configMultiYearly);

          const testUpiUri = generateUpiUri({
            upiId: configUpiId.trim() || "denbooks@upi",
            payeeName: configPayee.trim() || "DenBooks",
            amount: testQrAmount,
            note: "DenBooks Test Verification",
          });
          const testQrImg = generateQrCodeImageUrl(testUpiUri, 220);

          return (
            <div className="max-w-2xl mx-auto rounded-3xl border border-slate-800 bg-[#0c1424] p-6 shadow-xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Sliders size={18} className="text-cyan-400" />
                    <span>Super Admin UPI & Pricing Configuration</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Configure your official UPI ID for QR code generation and manage prices charged to centers.
                  </p>
                </div>

                {/* Test QR Toggle Button */}
                <button
                  type="button"
                  onClick={() => setShowTestQr(!showTestQr)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    showTestQr
                      ? "bg-cyan-400 text-slate-950 border-cyan-400 font-black shadow-md shadow-cyan-400/20"
                      : "bg-slate-900 border-slate-700 text-cyan-300 hover:border-cyan-400 hover:bg-slate-800"
                  }`}
                >
                  <QrCode size={14} />
                  <span>{showTestQr ? "Close Test QR" : "Test UPI QR"}</span>
                </button>
              </div>

              {/* Inline Test QR Modal / Preview Card */}
              {showTestQr && (
                <div className="rounded-2xl border border-cyan-500/40 bg-slate-950 p-4 shadow-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-bold text-white">Live Phone Scanner Test</span>
                    </div>
                    <span className="text-[10px] text-cyan-400 font-mono font-bold">
                      Scan to verify payee name on your phone
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="bg-white p-2.5 rounded-xl shadow-lg shrink-0">
                      <img
                        src={testQrImg}
                        alt="Test UPI QR"
                        className="h-32 w-32 object-contain"
                      />
                    </div>
                    <div className="space-y-2 text-xs flex-1 w-full text-left">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-semibold">Testing Target:</p>
                        <p className="font-mono text-cyan-300 font-bold">{configUpiId || "denbooks@upi"}</p>
                        <p className="text-slate-300 font-semibold">{configPayee || "DenBooks"}</p>
                      </div>

                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Select Test Amount:</p>
                        <div className="flex gap-2">
                          {[1, 199, 2499].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setTestAmount(amt)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                                testQrAmount === amt
                                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-400"
                                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              ₹{amt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        Open Google Pay, PhonePe, or Paytm on your phone, scan this QR, and check what registered name appears on the payment screen.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Official UPI ID (GPay / PhonePe / BHIM) *
                    </label>
                    <input
                      type="text"
                      required
                      value={configUpiId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfigUpiId(val);
                        if (val.trim() && !validateUpiFormat(val)) {
                          setUpiValidationError("Format must be name@bank (missing @ or bank handle)");
                        } else {
                          setUpiValidationError("");
                        }
                      }}
                      placeholder="e.g. srbtrollersyt@ybl or merchant@upi"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-xs text-cyan-300 font-mono font-bold focus:border-cyan-400 outline-none ${
                        upiValidationError ? "border-rose-500 bg-rose-950/20" : "border-slate-700 bg-slate-900"
                      }`}
                    />
                    {upiValidationError ? (
                      <p className="text-[10px] text-rose-400 font-semibold mt-1 flex items-center gap-1">
                        <AlertTriangle size={10} /> {upiValidationError}
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-500 mt-1">Where center owners transfer subscription fees</p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Official Payee Name (Shown in UPI apps) *
                    </label>
                    <input
                      type="text"
                      required
                      value={configPayee}
                      onChange={(e) => setConfigPayee(e.target.value)}
                      placeholder="e.g. DenBooks"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 outline-none"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Displayed as the transaction receiver name</p>
                  </div>
                </div>

                {/* Bank / VPA Name Match Warning Notice */}
                <div className="rounded-xl border border-amber-300 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/30 p-3 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2.5 shadow-2xs">
                  <AlertTriangle size={15} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="text-amber-950 dark:text-amber-300 font-bold">Bank / VPA Name Match Tip:</strong> Ensure your Payee Name (e.g. <strong>{configPayee || "DenBooks"}</strong>) matches or closely aligns with the legal account name registered to <strong>{configUpiId || "your UPI ID"}</strong>. When users scan and pay with GPay or PhonePe, the bank's registered legal account name will be displayed.
                  </div>
                </div>

                {/* Legal Entity & Invoice Header (Updatable at any time) */}
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3">
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      <Building size={14} className="text-cyan-400" />
                      <span>Legal Entity & Subscription Invoice Header</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      These details appear dynamically on official subscription invoices and receipts issued to center owners. You can update this address at any time.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Operating Entity / Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={configCompanyName}
                        onChange={(e) => setConfigCompanyName(e.target.value)}
                        placeholder="e.g. SRB Studios"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Support & Billing Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={configSupportEmail}
                        onChange={(e) => setConfigSupportEmail(e.target.value)}
                        placeholder="support@denbooks.in"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Official Registered / Geographic Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={configCompanyAddress}
                        onChange={(e) => setConfigCompanyAddress(e.target.value)}
                        placeholder="e.g. SRB Studios, Kerala, India (Update street address when finalized)"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        Printed on all subscriber tax invoices and regulatory compliance cards.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3 Tier Pricing Cards */}
                <div className="space-y-3 pt-1">
                  <label className="text-xs font-bold text-slate-200 block uppercase tracking-wider">
                    Official Tier Subscription Rates
                  </label>

                  {/* Tier 1: Single Counter (Starter) */}
                  <div className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-cyan-300">1. Single Counter (Starter Plan)</span>
                      <span className="text-[10px] text-slate-400 font-medium">Solo Operators &bull; 1 Staff Counter</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Monthly Fee (₹ / mo) *</label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-slate-500 font-bold text-xs select-none pointer-events-none">₹</span>
                          <input
                            type="number"
                            required
                            min="1"
                            value={configStarterMonthly}
                            onChange={(e) => setConfigStarterMonthly(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-7 pr-3 py-2 text-xs font-mono font-bold text-cyan-400 focus:border-cyan-400 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Annual Fee (₹ / yr) *</label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-slate-500 font-bold text-xs select-none pointer-events-none">₹</span>
                          <input
                            type="number"
                            required
                            min="1"
                            value={configStarterYearly}
                            onChange={(e) => setConfigStarterYearly(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-7 pr-3 py-2 text-xs font-mono font-bold text-cyan-400 focus:border-cyan-400 outline-none"
                          />
                        </div>
                        {/* Dynamic Discount Badge */}
                        {starterDiscount.percent > 0 ? (
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/20 border border-cyan-500/40 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                              <Sparkles size={10} /> Save {starterDiscount.percent}%
                            </span>
                            <span className="text-[10px] text-slate-400">
                              (₹{starterDiscount.effectiveMo}/mo &bull; Save ₹{starterDiscount.savedYr}/yr)
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 mt-1 block">No annual discount</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tier 2: Pro Center Hub */}
                  <div className="p-3.5 rounded-2xl border border-cyan-500/30 bg-cyan-950/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-emerald-300">2. Pro Center Hub</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold uppercase">Most Popular</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">Multi-Staff &bull; Cash Drawer Handover</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Monthly Fee (₹ / mo) *</label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-slate-500 font-bold text-xs select-none pointer-events-none">₹</span>
                          <input
                            type="number"
                            required
                            min="1"
                            value={configProMonthly}
                            onChange={(e) => setConfigProMonthly(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-7 pr-3 py-2 text-xs font-mono font-bold text-emerald-400 focus:border-cyan-400 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Annual Fee (₹ / yr) *</label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-slate-500 font-bold text-xs select-none pointer-events-none">₹</span>
                          <input
                            type="number"
                            required
                            min="1"
                            value={configProYearly}
                            onChange={(e) => setConfigProYearly(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-7 pr-3 py-2 text-xs font-mono font-bold text-emerald-400 focus:border-cyan-400 outline-none"
                          />
                        </div>
                        {/* Dynamic Discount Badge with Steep Discount Advisory */}
                        {proDiscount.percent > 0 ? (
                          <div className="mt-1.5 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                proDiscount.percent > 50
                                  ? "bg-amber-500/20 border border-amber-500/40 text-amber-300"
                                  : "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                              }`}>
                                <Sparkles size={10} /> Save {proDiscount.percent}%
                              </span>
                              <span className="text-[10px] text-slate-400">
                                (₹{proDiscount.effectiveMo}/mo &bull; Save ₹{proDiscount.savedYr}/yr)
                              </span>
                            </div>
                            {proDiscount.percent > 50 && (
                              <p className="text-[10px] text-amber-400 font-medium leading-tight">
                                ⚠️ Steep discount ({proDiscount.percent}%). Consider ₹2,499 – ₹2,999 to preserve healthy 30–40% margins.
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 mt-1 block">No annual discount</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tier 3: Multi-Branch Network */}
                  <div className="p-3.5 rounded-2xl border border-purple-500/30 bg-purple-950/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-purple-300">3. Multi-Branch Network</span>
                      <span className="text-[10px] text-slate-400 font-medium">Up to 5 Centers &bull; Enterprise</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Monthly Fee (₹ / mo) *</label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-slate-500 font-bold text-xs select-none pointer-events-none">₹</span>
                          <input
                            type="number"
                            required
                            min="1"
                            value={configMultiMonthly}
                            onChange={(e) => setConfigMultiMonthly(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-7 pr-3 py-2 text-xs font-mono font-bold text-purple-400 focus:border-cyan-400 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Annual Fee (₹ / yr) *</label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-slate-500 font-bold text-xs select-none pointer-events-none">₹</span>
                          <input
                            type="number"
                            required
                            min="1"
                            value={configMultiYearly}
                            onChange={(e) => setConfigMultiYearly(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-7 pr-3 py-2 text-xs font-mono font-bold text-purple-400 focus:border-cyan-400 outline-none"
                          />
                        </div>
                        {/* Dynamic Discount Badge */}
                        {multiDiscount.percent > 0 ? (
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 rounded-md bg-purple-500/20 border border-purple-500/40 px-1.5 py-0.5 text-[10px] font-bold text-purple-300">
                              <Sparkles size={10} /> Save {multiDiscount.percent}%
                            </span>
                            <span className="text-[10px] text-slate-400">
                              (₹{multiDiscount.effectiveMo}/mo &bull; Save ₹{multiDiscount.savedYr}/yr)
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 mt-1 block">No annual discount</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      WhatsApp Support Number (Optional)
                    </label>
                    <div className="flex items-center">
                      <span className="rounded-l-xl border border-r-0 border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-mono font-bold text-cyan-400 select-none">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={configWa}
                        onChange={(e) => setConfigWa(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="7012584152"
                        className="w-full rounded-r-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white font-mono focus:border-cyan-400 outline-none"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {configWa.length === 10 ? (
                        <span className="text-emerald-400 font-mono">
                          Deep link: https://wa.me/91{configWa}
                        </span>
                      ) : (
                        "Enter 10-digit mobile number for WhatsApp verification links"
                      )}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Master Admin PIN / Passcode *
                    </label>
                    <input
                      type="text"
                      required
                      value={configPin}
                      onChange={(e) => setConfigPin(e.target.value)}
                      placeholder="9999"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-amber-300 font-mono font-bold focus:border-cyan-400 outline-none"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Passcode for instant bypass activation</p>
                  </div>
                </div>

                {savedSettingsSuccess && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-300 flex items-center gap-2 shadow-sm">
                    <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                    <span>Configuration saved successfully! Receiving UPI ID is set to {configUpiId}. Dynamic QR codes and payment links have been updated across the entire platform.</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition shadow-md shadow-cyan-400/20 cursor-pointer"
                  >
                    <CheckCircle2 size={16} />
                    <span>Save Configuration</span>
                  </button>
                </div>
              </form>
            </div>
          );
        })()}
      </main>
    </div>
  );
}
