"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  IndianRupee,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  Landmark,
  Calendar,
  Download,
  Printer,
  CheckCircle2,
  Clock3,
  Search,
  Filter,
  Trash2,
  Pencil,
  RefreshCw,
  MessageCircle,
  FileText,
  ShoppingBag,
  CreditCard,
  AlertTriangle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Receipt,
  X,
  Send,
  Zap,
  Settings,
  RotateCcw,
  Check,
  Users,
  Smartphone,
  Monitor,
} from "lucide-react";
import OwnerMobileSnapshot from "@/components/OwnerMobileSnapshot";
import { useTheme } from "@/context/ThemeContext";
import { escapeHtml } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { resolveCurrentTenantId } from "@/lib/services/tenant";
import {
  AccountTransaction,
  PortalWallet,
  CounterProduct,
  DEFAULT_COUNTER_PRODUCTS,
  ServiceChargeItem,
  DEFAULT_SERVICE_CHARGES,
  TransactionType,
  PaymentMethod,
  PaymentSplit,
  AccountCategory,
  getTodayDateString,
  getAccountTransactions,
  createAccountTransaction,
  updateAccountTransaction,
  deleteAccountTransaction,
  settleTransaction,
  getPortalWallets,
  topupPortalWallet,
  deductPortalWallet,
  creditBankWallet,
  findBankWallet,
  calculateDaybookSummary,
  getOpeningBalanceOverride,
  setOpeningBalanceOverride,
  saveCloudOpeningOverride,
  reversePortalTopup,
  isOpeningOverrideTx,
  isNonExpenseCashOut,
  matchesActiveBranch,
  getCounterProducts,
  saveCounterProducts,
  getServiceChargesMaster,
  saveServiceChargesMaster,
  resetAllBalancesToZero,
  resetPortalWalletsToZero,
  resetDaybookTransactions,
} from "@/lib/services/accounts.service";
import { getEmployees, Employee } from "@/lib/services/employee.service";
import { getActiveBranchIdSync } from "@/lib/services/branch.service";
import { getCurrentTenantSubscription, isOnFreePlan } from "@/lib/services/subscription.service";

export type AccountsSubTab = "daybook" | "counter_pos" | "khata";
export const VALID_SUBTABS: AccountsSubTab[] = ["daybook", "counter_pos", "khata"];

/* ============================ KPI CARD ============================ */
interface KpiCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: "emerald" | "cyan" | "indigo" | "teal" | "red" | "amber" | "violet";
  sublabel: string;
  trend?: string;
  isDark: boolean;
}

const KPI_COLORS: Record<string, {
  cardLight: string;
  cardDark: string;
  iconLight: string;
  iconDark: string;
  labelLight: string;
  labelDark: string;
  textLight: string;
  textDark: string;
  subLight: string;
  subDark: string;
  pillLight: string;
  pillDark: string;
  blobLight: string;
}> = {
  violet: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#6d4aff] via-[#5b46f6] to-[#7c66ff] border-indigo-400/40 shadow-[0_12px_28px_rgba(91,63,245,0.28)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#4f39d6] via-[#4338ca] to-[#3730a3] border-indigo-400/30 shadow-[0_12px_28px_rgba(0,0,0,0.35)]",
    iconLight: "text-white",
    iconDark: "text-white",
    labelLight: "text-white/90",
    labelDark: "text-indigo-100",
    textLight: "text-white keep-white",
    textDark: "text-white",
    subLight: "text-white/80",
    subDark: "text-indigo-100/80",
    pillLight: "bg-white text-[#4f39d6] shadow-sm",
    pillDark: "bg-white/15 text-white border border-white/25",
    blobLight: "bg-white/15",
  },
  emerald: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#dcfce7] via-[#ccf7ea] to-[#b8f0dc] border-emerald-200/80 shadow-[0_10px_24px_rgba(16,185,129,0.14)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#0f2b27] to-[#0c2123] border-emerald-500/30",
    iconLight: "text-emerald-700",
    iconDark: "text-emerald-300",
    labelLight: "text-emerald-900",
    labelDark: "text-emerald-300",
    textLight: "text-emerald-950",
    textDark: "text-white",
    subLight: "text-emerald-800/80",
    subDark: "text-emerald-200/75",
    pillLight: "bg-white/90 text-emerald-800 border border-emerald-200/70 shadow-2xs",
    pillDark: "bg-emerald-500/20 text-emerald-200 border border-emerald-500/30",
    blobLight: "bg-emerald-400/20",
  },
  cyan: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#e0f2fe] via-[#dbeafe] to-[#cde7ff] border-sky-200/80 shadow-[0_10px_24px_rgba(59,130,246,0.13)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#0f213d] to-[#0d1930] border-sky-500/30",
    iconLight: "text-blue-700",
    iconDark: "text-sky-300",
    labelLight: "text-blue-950",
    labelDark: "text-sky-300",
    textLight: "text-slate-900",
    textDark: "text-white",
    subLight: "text-blue-900/75",
    subDark: "text-sky-200/75",
    pillLight: "bg-white/90 text-blue-800 border border-blue-200/70 shadow-2xs",
    pillDark: "bg-sky-500/20 text-sky-200 border border-sky-500/30",
    blobLight: "bg-sky-400/20",
  },
  indigo: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#f3e8ff] via-[#ede9fe] to-[#e4d9ff] border-violet-200/80 shadow-[0_10px_24px_rgba(124,58,237,0.12)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#1f1842] to-[#171233] border-violet-500/30",
    iconLight: "text-violet-700",
    iconDark: "text-violet-300",
    labelLight: "text-violet-950",
    labelDark: "text-violet-300",
    textLight: "text-slate-950",
    textDark: "text-white",
    subLight: "text-violet-900/75",
    subDark: "text-violet-200/75",
    pillLight: "bg-white/90 text-violet-800 border border-violet-200/70 shadow-2xs",
    pillDark: "bg-violet-500/20 text-violet-200 border border-violet-500/30",
    blobLight: "bg-violet-400/20",
  },
  teal: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#e6fff7] via-[#d7f7ee] to-[#c7f2e7] border-teal-200/80 shadow-[0_10px_24px_rgba(20,184,166,0.13)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#0e2a29] to-[#0a1f20] border-teal-500/30",
    iconLight: "text-teal-700",
    iconDark: "text-teal-300",
    labelLight: "text-teal-950",
    labelDark: "text-teal-300",
    textLight: "text-emerald-950",
    textDark: "text-white",
    subLight: "text-teal-900/75",
    subDark: "text-teal-200/75",
    pillLight: "bg-white/90 text-teal-800 border border-teal-200/70 shadow-2xs",
    pillDark: "bg-teal-500/20 text-teal-200 border border-teal-500/30",
    blobLight: "bg-teal-400/20",
  },
  red: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#ffe4e6] via-[#fee2e2] to-[#ffd4d8] border-rose-200/80 shadow-[0_10px_24px_rgba(244,63,94,0.13)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#2f111a] to-[#240d14] border-rose-500/35",
    iconLight: "text-rose-700",
    iconDark: "text-rose-300",
    labelLight: "text-rose-950",
    labelDark: "text-rose-300",
    textLight: "text-rose-950",
    textDark: "text-white",
    subLight: "text-rose-800/80",
    subDark: "text-rose-200/75",
    pillLight: "bg-white/90 text-rose-800 border border-rose-200/70 shadow-2xs",
    pillDark: "bg-rose-500/20 text-rose-200 border border-rose-500/30",
    blobLight: "bg-rose-400/20",
  },
  amber: {
    cardLight: "keep-gradient bg-gradient-to-br from-[#fef3c7] via-[#ffedd5] to-[#fde68a] border-amber-200/80 shadow-[0_10px_24px_rgba(245,158,11,0.13)]",
    cardDark: "keep-gradient bg-gradient-to-br from-[#2e200d] to-[#211608] border-amber-500/35",
    iconLight: "text-amber-700",
    iconDark: "text-amber-300",
    labelLight: "text-amber-950",
    labelDark: "text-amber-300",
    textLight: "text-amber-950",
    textDark: "text-white",
    subLight: "text-amber-800/80",
    subDark: "text-amber-200/75",
    pillLight: "bg-white/90 text-amber-800 border border-amber-200/70 shadow-2xs",
    pillDark: "bg-amber-500/20 text-amber-200 border border-amber-500/30",
    blobLight: "bg-amber-400/20",
  },
};

function KpiCard({ label, value, icon, color, sublabel, trend, isDark }: KpiCardProps) {
  const c = KPI_COLORS[color];
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 flex flex-col justify-between gap-2.5 transition hover:-translate-y-0.5 ${
        isDark ? c.cardDark : c.cardLight
      }`}
    >
      {/* Subtle decorative wave circle */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full blur-xl ${c.blobLight}`}
      />

      <div className="relative flex items-center justify-between gap-2">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-xl ${
            color === "violet"
              ? "bg-white/20"
              : isDark
              ? "bg-white/10"
              : "bg-white/65 shadow-2xs"
          }`}
        >
          {React.cloneElement(icon as React.ReactElement, { className: isDark ? c.iconDark : c.iconLight } as any)}
        </div>
      </div>

      <div className="relative">
        <span className={`text-[10.5px] uppercase font-bold tracking-wider block ${isDark ? c.labelDark : c.labelLight}`}>
          {label}
        </span>
        <p className={`mt-0.5 text-2xl font-extrabold font-mono tabular-nums tracking-tight ${isDark ? c.textDark : c.textLight}`}>
          ₹ {value}
        </p>
      </div>

      <div className="relative flex items-center justify-between gap-2 pt-1">
        <span className={`text-[10.5px] font-medium truncate ${isDark ? c.subDark : c.subLight}`}>
          {sublabel}
        </span>
        {trend && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${
              isDark ? c.pillDark : c.pillLight
            }`}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

interface AccountsModuleProps {
  initialTab?: AccountsSubTab;
  hideHeaderWidgets?: boolean;
}

export function AccountsModule({ initialTab, hideHeaderWidgets = false }: AccountsModuleProps = {}) {
  const [subTab, setSubTabState] = useState<AccountsSubTab>(initialTab || "daybook");

  // Sync sub-tab with URL search parameter or localStorage on mount
  useEffect(() => {
    if (initialTab) {
      setSubTabState(initialTab);
      return;
    }
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const subParam = params.get("sub") as AccountsSubTab;
    if (subParam && VALID_SUBTABS.includes(subParam)) {
      setSubTabState(subParam);
      return;
    }
    try {
      const saved = localStorage.getItem("dd_accounts_subtab") as AccountsSubTab;
      if (saved && VALID_SUBTABS.includes(saved)) {
        setSubTabState(saved);
      }
    } catch {}
  }, [initialTab]);

  const setSubTab = useCallback((tab: AccountsSubTab) => {
    setSubTabState(tab);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("dd_accounts_subtab", tab);
        const url = new URL(window.location.href);
        url.searchParams.set("sub", tab);
        window.history.replaceState({}, "", url.toString());
      } catch {}
    }
  }, []);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [transactions, setTransactions] = useState<AccountTransaction[]>([]);
  const [activeBranchId, setActiveBranchId] = useState<string>("all");

  useEffect(() => {
    const syncBranch = () => setActiveBranchId(getActiveBranchIdSync());
    syncBranch();
    window.addEventListener("denbooks:branch-changed", syncBranch);
    return () => window.removeEventListener("denbooks:branch-changed", syncBranch);
  }, []);

  const branchTransactions = useMemo(
    () => transactions.filter((tx) => matchesActiveBranch(tx.branch_id, activeBranchId)),
    [transactions, activeBranchId]
  );
  const [wallets, setWallets] = useState<PortalWallet[]>([]);
  const branchWallets = useMemo(
    () => wallets.filter((w) => matchesActiveBranch(w.branch_id, activeBranchId)),
    [wallets, activeBranchId]
  );
  const [products, setProducts] = useState<CounterProduct[]>([]);
  const [serviceCharges, setServiceCharges] = useState<ServiceChargeItem[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [staffFilter, setStaffFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<TransactionType | "all">("all");
  const [filterMethod, setFilterMethod] = useState<PaymentMethod | "all">("all");

  const [centerProfile, setCenterProfile] = useState<{
    name: string;
    phone: string;
    centerCode: string;
  }>({
    name: "DenBooks",
    phone: "",
    centerCode: "",
  });

  // Owner Mobile Snapshot vs Detailed Desktop Tables
  const [viewMode, setViewMode] = useState<"auto" | "snapshot" | "desktop">("auto");
  const [isMobileScreen, setIsMobileScreen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkMobile = () => {
      setIsMobileScreen(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const { isDark } = useTheme();
  const showMobileSnapshot = subTab === "daybook" && (viewMode === "snapshot" || (viewMode === "auto" && isMobileScreen));

  useEffect(() => {
    const readCachedProfile = () => {
      if (typeof window === "undefined") return;
      try {
        const stored = localStorage.getItem("denbooks_current_tenant");
        if (stored) {
          const parsed = JSON.parse(stored);
          const cleanCenterCode = parsed.centerCode === "KNR059" ? "" : (parsed.centerCode || "");
          const cleanPhone = parsed.phone === "9876543210" ? "" : (parsed.phone || "");
          setCenterProfile({
            name: parsed.name || "DenBooks",
            phone: cleanPhone,
            centerCode: cleanCenterCode,
          });
        }
      } catch {}
    };
    readCachedProfile();

    // Also pull live center name & phone directly from Supabase so Khata reminders never show stale numbers
    (async () => {
      try {
        const tid = await resolveCurrentTenantId();
        if (!tid) return;
        const { data } = await supabase
          .from("tenants")
          .select("shop_name, name, owner_phone, phone, center_code")
          .eq("id", tid)
          .maybeSingle();
        if (data) {
          const liveName = data.shop_name || data.name || "DenBooks";
          const rawPhone = data.owner_phone || data.phone || "";
          const livePhone = rawPhone === "9876543210" ? "" : rawPhone;
          const liveCode = data.center_code === "KNR059" ? "" : (data.center_code || "");
          setCenterProfile({ name: liveName, phone: livePhone, centerCode: liveCode });
        }
      } catch {}
    })();

    window.addEventListener("storage", readCachedProfile);
    return () => window.removeEventListener("storage", readCachedProfile);
  }, []);

  // Modals state
  const [showWalletForm, setShowWalletForm] = useState(false);
const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invMode, setInvMode] = useState<"citizen" | "counter" | "custom">("citizen");
  const [invDate, setInvDate] = useState<string>(getTodayDateString());
  const [invCustomerName, setInvCustomerName] = useState("");
  const [invCustomerPhone, setInvCustomerPhone] = useState("");
  const [invRefId, setInvRefId] = useState("");
  const [invPaymentMethod, setInvPaymentMethod] = useState<PaymentMethod>("Cash");
  const [invIsCredit, setInvIsCredit] = useState(false);
  const [isSplitMode, setIsSplitMode] = useState(true);
  const [invCashAmount, setInvCashAmount] = useState<string>("");
  const [invUpiAmount, setInvUpiAmount] = useState<string>("");
  const [invCreditAmount, setInvCreditAmount] = useState<string>("0");
  const [savingInvoice, setSavingInvoice] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [adminInvAutoPrint, setAdminInvAutoPrint] = useState(false);

  // Citizen Service Invoice inputs
  const [invServiceId, setInvServiceId] = useState("");
  const [invServiceName, setInvServiceName] = useState("");
  const [invServiceCategory, setInvServiceCategory] = useState("Govt Portals");
  const [invGovtFee, setInvGovtFee] = useState("0");
  const [invServiceCharge, setInvServiceCharge] = useState("");
  const [invWalletId, setInvWalletId] = useState("");
  const [invServiceNotes, setInvServiceNotes] = useState("");
  const [invExtraItems, setInvExtraItems] = useState<
    Array<{ id: string; name: string; govtFee: string; serviceCharge: string }>
  >([]);

  // Counter POS Invoice inputs
  const [invCart, setInvCart] = useState<Array<{ product: CounterProduct; qty: number }>>([]);
  const [invCustomItem, setInvCustomItem] = useState("");
  const [invCustomRate, setInvCustomRate] = useState("");
  const [invCustomQty, setInvCustomQty] = useState("1");

  // Custom Bill inputs
  const [invCustomTitle, setInvCustomTitle] = useState("");
  const [invCustomAmount, setInvCustomAmount] = useState("");
  const [invCustomCategory, setInvCustomCategory] = useState<AccountCategory>("Service Request");
  const [invCustomNotes, setInvCustomNotes] = useState("");

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showOpeningModal, setShowOpeningModal] = useState(false);
  const [openingModalTab, setOpeningModalTab] = useState<"withdraw" | "edit">("withdraw");
  const [openingOverrideInput, setOpeningOverrideInput] = useState("");
  const [openingOverrideVal, setOpeningOverrideVal] = useState<number | null>(null);
  const [cashTakenAmount, setCashTakenAmount] = useState("");
  const [cashTakenNote, setCashTakenNote] = useState("");
  const [savingOpeningAction, setSavingOpeningAction] = useState(false);
  const [showCounterModal, setShowCounterModal] = useState(false);
  const [showTopupModal, setShowTopupModal] = useState(false);
  const [targetWallet, setTargetWallet] = useState<PortalWallet | null>(null);

  // Service Charges & Rates Pricing modal state
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [pricingTab, setPricingTab] = useState<"counter" | "services">("counter");
  const [editingProducts, setEditingProducts] = useState<CounterProduct[]>([]);
  const [editingCharges, setEditingCharges] = useState<ServiceChargeItem[]>([]);
  const [savingPrices, setSavingPrices] = useState(false);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState("");

  // Reset Balances & Daybook modal state
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccessMsg, setResetSuccessMsg] = useState("");

  // Add Option Form states for Service Charges
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceCategory, setNewServiceCategory] = useState("Govt Portals");
  const [newServiceCharge, setNewServiceCharge] = useState("");

  // Add Option Form states for Counter POS Products
  const [showAddProdForm, setShowAddProdForm] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState<"print" | "photo" | "card" | "service">("print");
  const [newProdUnit, setNewProdUnit] = useState("page");
  const [newProdRate, setNewProdRate] = useState("");

  // Form states for Expense
  const [expCategory, setExpCategory] = useState<AccountCategory>("Paper & Stationery");
  const [expTitle, setExpTitle] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expMethod, setExpMethod] = useState<PaymentMethod>("Cash");
  const [expDesc, setExpDesc] = useState("");
  const [savingExp, setSavingExp] = useState(false);

  // Form states for Counter POS Quick Sale
  const [posCart, setPosCart] = useState<Array<{ product: CounterProduct; qty: number }>>([]);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemRate, setCustomItemRate] = useState("");
  const [customItemQty, setCustomItemQty] = useState("1");
  const [posMethod, setPosMethod] = useState<PaymentMethod>("Cash");
  const [posCustomerName, setPosCustomerName] = useState("");
  const [posCustomerPhone, setPosCustomerPhone] = useState("");
  const [posIsCredit, setPosIsCredit] = useState(false);
  const [savingPos, setSavingPos] = useState(false);

  // Form states for Wallet Topup
  const [topupAmount, setTopupAmount] = useState("3000");
  const [topupMethod, setTopupMethod] = useState<PaymentMethod>("UPI");
  const [topupSource, setTopupSource] = useState<"own" | "counter">("own");
  const [cashTakenKind, setCashTakenKind] = useState<"withdraw" | "debt" | "expense">("withdraw");
  const [ledgerWallet, setLedgerWallet] = useState<PortalWallet | null>(null);
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "counter" | "own">("all");
  const [reversingTxId, setReversingTxId] = useState<string | null>(null);
  const [upgradeFeatureName, setUpgradeFeatureName] = useState<string | null>(null);

  function requireProFeature(featureName: string): boolean {
    if (isOnFreePlan(getCurrentTenantSubscription())) {
      setUpgradeFeatureName(featureName);
      return false;
    }
    return true;
  }
  const [savingTopup, setSavingTopup] = useState(false);

  // Settle credit modal/state
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const [partialPayTx, setPartialPayTx] = useState<AccountTransaction | null>(null);
  const [partialPayAmount, setPartialPayAmount] = useState<string>("");
  const [partialPayMethod, setPartialPayMethod] = useState<PaymentMethod>("Cash");
  const [savingPartialPay, setSavingPartialPay] = useState<boolean>(false);

  // Load Data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [txList, walletList, empList] = await Promise.all([
        getAccountTransactions(),
        getPortalWallets(),
        getEmployees(),
      ]);
      setTransactions(txList);
      setWallets(walletList);
      setEmployees(empList);
      setProducts(getCounterProducts());
      setServiceCharges(getServiceChargesMaster());
    } catch (e) {
      console.error("Accounts load error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    let lastFocusRefresh = Date.now();
    const refreshWallets = () => {
      getPortalWallets().then(setWallets).catch(() => {});
    };
    const handleFocus = () => {
      // Throttle focus refreshes (30s cooldown) to protect Supabase Free Tier quota
      if (Date.now() - lastFocusRefresh < 30_000) return;
      lastFocusRefresh = Date.now();
      refreshWallets();
    };
    window.addEventListener("denbooks:wallets-changed", refreshWallets);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("denbooks:wallets-changed", refreshWallets);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadData]);

  function openPricingModal() {
    setEditingProducts([...getCounterProducts()]);
    setEditingCharges([...getServiceChargesMaster()]);
    setShowAddServiceForm(false);
    setShowAddProdForm(false);
    setNewServiceName("");
    setNewServiceCharge("");
    setNewProdName("");
    setNewProdRate("");
    setSavedSuccessMsg("");
    setShowPricingModal(true);
  }

  function handleSaveAllPrices(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSavingPrices(true);
    try {
      saveCounterProducts(editingProducts);
      saveServiceChargesMaster(editingCharges);
      setProducts([...editingProducts]);
      setServiceCharges([...editingCharges]);
      setSavedSuccessMsg("Service charges and rates saved successfully!");
      setTimeout(() => setSavedSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to save service charges.");
    } finally {
      setSavingPrices(false);
    }
  }

  function handleResetDefaultPrices() {
    if (confirm("Reset all rates to standard factory defaults?")) {
      setEditingProducts([...DEFAULT_COUNTER_PRODUCTS]);
      setEditingCharges([...DEFAULT_SERVICE_CHARGES]);
      saveCounterProducts([...DEFAULT_COUNTER_PRODUCTS]);
      saveServiceChargesMaster([...DEFAULT_SERVICE_CHARGES]);
      setProducts([...DEFAULT_COUNTER_PRODUCTS]);
      setServiceCharges([...DEFAULT_SERVICE_CHARGES]);
      setShowAddServiceForm(false);
      setShowAddProdForm(false);
      setSavedSuccessMsg("Reset to standard defaults and saved!");
      setTimeout(() => setSavedSuccessMsg(""), 3000);
    }
  }

  function handleAddServiceOption(e: React.FormEvent) {
    e.preventDefault();
    if (!newServiceName.trim()) {
      alert("Please enter a service name.");
      return;
    }
    const charge = parseFloat(newServiceCharge);
    if (isNaN(charge) || charge < 0) {
      alert("Please enter a valid default charge (₹).");
      return;
    }
    const newItem: ServiceChargeItem = {
      id: `sc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      serviceName: newServiceName.trim(),
      defaultCharge: charge,
      category: newServiceCategory.trim() || "Govt Portals",
    };
    const updated = [newItem, ...editingCharges];
    setEditingCharges(updated);
    saveServiceChargesMaster(updated);
    setServiceCharges(updated);
    setNewServiceName("");
    setNewServiceCharge("");
    setShowAddServiceForm(false);
    setSavedSuccessMsg(`Added "${newItem.serviceName}" (₹${newItem.defaultCharge}) successfully!`);
    setTimeout(() => setSavedSuccessMsg(""), 3500);
  }

  function handleDeleteCharge(id: string) {
    const updated = editingCharges.filter((item) => item.id !== id);
    setEditingCharges(updated);
    saveServiceChargesMaster(updated);
    setServiceCharges(updated);
    setSavedSuccessMsg("Service removed successfully.");
    setTimeout(() => setSavedSuccessMsg(""), 3000);
  }

  function handleAddProductOption(e: React.FormEvent) {
    e.preventDefault();
    if (!newProdName.trim()) {
      alert("Please enter a product name.");
      return;
    }
    const rate = parseFloat(newProdRate);
    if (isNaN(rate) || rate < 0) {
      alert("Please enter a valid rate (₹).");
      return;
    }
    const newProd: CounterProduct = {
      id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: newProdName.trim(),
      rate: rate,
      unit: newProdUnit.trim() || "page",
      category: newProdCategory,
    };
    const updated = [newProd, ...editingProducts];
    setEditingProducts(updated);
    saveCounterProducts(updated);
    setProducts(updated);
    setNewProdName("");
    setNewProdRate("");
    setNewProdUnit("page");
    setShowAddProdForm(false);
    setSavedSuccessMsg(`Added "${newProd.name}" (₹${newProd.rate}/${newProd.unit}) successfully!`);
    setTimeout(() => setSavedSuccessMsg(""), 3500);
  }

  function handleDeleteProduct(id: string) {
    const updated = editingProducts.filter((p) => p.id !== id);
    setEditingProducts(updated);
    saveCounterProducts(updated);
    setProducts(updated);
    setSavedSuccessMsg("Product removed successfully.");
    setTimeout(() => setSavedSuccessMsg(""), 3000);
  }

  async function handleResetWalletsOnly() {
    setIsResetting(true);
    setResetSuccessMsg("");
    try {
      const updatedWallets = await resetPortalWalletsToZero();
      setWallets([...updatedWallets]);
      await loadData();
      setResetSuccessMsg("Bank & portal accounts reset to ₹0 in Supabase! (Your daybook services were preserved).");
      setTimeout(() => {
        setResetSuccessMsg("");
        setShowResetModal(false);
      }, 1800);
    } catch (e: any) {
      alert("Error resetting bank accounts: " + (e?.message || e));
    } finally {
      setIsResetting(false);
    }
  }

  async function handleResetDaybookOnly() {
    setIsResetting(true);
    setResetSuccessMsg("");
    try {
      const updatedTx = await resetDaybookTransactions();
      setTransactions([...updatedTx]);
      await loadData();
      setResetSuccessMsg("Daybook transactions cleared from Supabase! (Bank account balances preserved).");
      setTimeout(() => {
        setResetSuccessMsg("");
        setShowResetModal(false);
      }, 1800);
    } catch (e: any) {
      alert("Error clearing daybook: " + (e?.message || e));
    } finally {
      setIsResetting(false);
    }
  }

  async function handleResetAllComplete() {
    setIsResetting(true);
    setResetSuccessMsg("");
    try {
      const { transactions: clearedTx, wallets: zeroWallets } = await resetAllBalancesToZero();
      setTransactions([...clearedTx]);
      setWallets([...zeroWallets]);
      await loadData();
      setResetSuccessMsg("Complete reset done! All bank accounts & daybook cleared in Supabase.");
      setTimeout(() => {
        setResetSuccessMsg("");
        setShowResetModal(false);
      }, 1800);
    } catch (e: any) {
      alert("Error resetting all balances: " + (e?.message || e));
    } finally {
      setIsResetting(false);
    }
  }

  useEffect(() => {
    setOpeningOverrideVal(getOpeningBalanceOverride(selectedDate));
  }, [selectedDate, transactions]);

  // Daybook Summary for the selected date & staff filter
  const [profitView, setProfitView] = useState<"daily" | "monthly">("daily");
  const summary = useMemo(() => {
    const relevantTx = staffFilter === "all"
      ? branchTransactions
      : branchTransactions.filter((tx) => tx.employee_id === staffFilter);
    return calculateDaybookSummary(relevantTx, selectedDate, activeBranchId === "all" || activeBranchId.startsWith("br-main-") ? openingOverrideVal : null);
  }, [branchTransactions, selectedDate, staffFilter, openingOverrideVal, activeBranchId]);

  // Monthly Profit Summary for the selected month & staff filter
  const monthlySummary = useMemo(() => {
    const monthPrefix = (selectedDate || getTodayDateString()).slice(0, 7);
    const [yr, mo] = monthPrefix.split("-").map(Number);
    const monthLabel =
      yr && mo
        ? new Date(yr, mo - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
        : monthPrefix;
    const relevantTx = (staffFilter === "all"
      ? branchTransactions
      : branchTransactions.filter((tx) => tx.employee_id === staffFilter)
    ).filter((tx) => tx.transaction_date?.startsWith(monthPrefix) && !isOpeningOverrideTx(tx));

    let monthRevenue = 0;
    let monthExpense = 0;
    const activeDays = new Set<string>();

    for (const tx of relevantTx) {
      if (tx.transaction_date) activeDays.add(tx.transaction_date);
      if (tx.type === "income") {
        if (tx.payment_split) {
          const c = Number(tx.payment_split.cash) || 0;
          const u = Number(tx.payment_split.upi) || 0;
          if (c + u > 0) {
            const shopCharge =
              tx.service_charge !== undefined && tx.service_charge !== null
                ? Number(tx.service_charge) || 0
                : (Number(tx.amount) || 0) - (Number(tx.govt_fee) || 0);
            monthRevenue += tx.is_settled
              ? shopCharge
              : Math.max(0, c + u - (Number(tx.govt_fee) || 0));
          }
        } else if (tx.is_settled) {
          const shopCharge =
            tx.service_charge !== undefined && tx.service_charge !== null
              ? Number(tx.service_charge) || 0
              : (Number(tx.amount) || 0) - (Number(tx.govt_fee) || 0);
          monthRevenue += shopCharge;
        }
      } else if (tx.type === "expense" && !isNonExpenseCashOut(tx)) {
        monthExpense += Number(tx.amount) || 0;
      }
    }

    return {
      monthLabel,
      monthRevenue,
      monthExpense,
      monthProfit: monthRevenue - monthExpense,
      daysCount: activeDays.size,
    };
  }, [transactions, selectedDate, staffFilter]);

  function openOpeningBalanceModal() {
    setOpeningModalTab("withdraw");
    setCashTakenKind("withdraw");
    setCashTakenAmount("");
    setCashTakenNote("Owner Cash Taken");
    setOpeningOverrideInput(String(summary.openingBalance));
    setShowOpeningModal(true);
  }

  async function handleSaveOpeningOverride(e: React.FormEvent) {
    e.preventDefault();
    const num = parseFloat(openingOverrideInput);
    if (!Number.isFinite(num) || num < 0) {
      alert("Please enter a valid non-negative opening balance.");
      return;
    }
    setSavingOpeningAction(true);
    try {
      const savedTx = await saveCloudOpeningOverride(selectedDate, num);
      setOpeningOverrideVal(num);
      if (savedTx) {
        setTransactions((prev) => [
          savedTx,
          ...prev.filter((t) => !(isOpeningOverrideTx(t) && t.transaction_date === selectedDate)),
        ]);
      }
      setShowOpeningModal(false);
    } finally {
      setSavingOpeningAction(false);
    }
  }

  async function handleResetOpeningOverride() {
    setSavingOpeningAction(true);
    try {
      await saveCloudOpeningOverride(selectedDate, null);
      setOpeningOverrideVal(null);
      setTransactions((prev) =>
        prev.filter((t) => !(isOpeningOverrideTx(t) && t.transaction_date === selectedDate))
      );
      setShowOpeningModal(false);
    } finally {
      setSavingOpeningAction(false);
    }
  }

  async function handleRecordCashTaken(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(cashTakenAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      alert("Please enter a valid cash taken amount greater than ₹0.");
      return;
    }
    setSavingOpeningAction(true);
    try {
      const noteText = cashTakenNote.trim();
      const isDepositReason = /\bdeposit\b/i.test(noteText);
      const bankWallet = isDepositReason ? findBankWallet(wallets) : undefined;

      // Auto-credit Bank wallet ONLY when reason explicitly says "Deposit"
      if (isDepositReason && bankWallet && cashTakenKind !== "expense") {
        const updatedWallet = await topupPortalWallet(bankWallet.id, amt, "Cash", "counter");
        setWallets((prev) => prev.map((w) => (w.id === updatedWallet.id ? updatedWallet : w)));
        await loadData();
        setShowOpeningModal(false);
        return;
      }

      const category: AccountCategory =
        cashTakenKind === "debt"
          ? "Debt Repayment"
          : cashTakenKind === "withdraw"
          ? "Owner Withdrawal"
          : "Other Expense";
      const referenceId =
        cashTakenKind === "debt"
          ? "NONEXP-DEBT"
          : cashTakenKind === "withdraw"
          ? "NONEXP-WITHDRAW"
          : `EXP-${Date.now().toString().slice(-6)}`;
      const defaultTitle =
        cashTakenKind === "debt"
          ? "Debt Repayment"
          : cashTakenKind === "withdraw"
          ? "Owner Cash Taken"
          : "Cash Expense";

      const newTx = await createAccountTransaction({
        transaction_date: selectedDate || getTodayDateString(),
        type: "expense",
        category,
        title: noteText || defaultTitle,
        description:
          cashTakenKind === "expense"
            ? `Cash expense from drawer (₹${amt})`
            : `Non-expense cash out from drawer (${category}) — ₹${amt}`,
        amount: amt,
        govt_fee: 0,
        service_charge: 0,
        payment_method: "Cash",
        reference_id: referenceId,
        is_settled: true,
        employee_id: "emp-owner",
        employee_name: "Admin (Owner)",
      });
      setTransactions((prev) => (prev.some((t) => t.id === newTx.id) ? prev : [newTx, ...prev]));
      setShowOpeningModal(false);
    } catch (err) {
      console.error(err);
      alert("Failed to record cash withdrawal.");
    } finally {
      setSavingOpeningAction(false);
    }
  }

  // Filtered transactions for daybook (hide internal OPENING-OVERRIDE sync rows)
  const filteredDaybookTx = useMemo(() => {
    return branchTransactions.filter((tx) => {
      if (isOpeningOverrideTx(tx)) return false;
      if (tx.transaction_date !== selectedDate) return false;
      if (filterType !== "all" && tx.type !== filterType) return false;
      if (filterMethod !== "all") {
        if (tx.payment_split) {
          const matchesCash = filterMethod === "Cash" && Number(tx.payment_split.cash) > 0;
          const matchesUpi =
            (filterMethod === "UPI" || filterMethod === "Bank Transfer") &&
            Number(tx.payment_split.upi) > 0;
          if (!matchesCash && !matchesUpi) return false;
        } else if (tx.payment_method !== filterMethod) {
          return false;
        }
      }
      if (staffFilter !== "all" && tx.employee_id !== staffFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = tx.title.toLowerCase().includes(q);
        const matchesCust = (tx.customer_name || "").toLowerCase().includes(q);
        const matchesPhone = (tx.customer_phone || "").toLowerCase().includes(q);
        const matchesRef = (tx.reference_id || "").toLowerCase().includes(q);
        const matchesStaff = (tx.employee_name || "").toLowerCase().includes(q);
        if (!matchesTitle && !matchesCust && !matchesPhone && !matchesRef && !matchesStaff) return false;
      }
      return true;
    });
  }, [transactions, selectedDate, filterType, filterMethod, staffFilter, searchQuery]);

  // Unsettled Khata (Credit/Due) across all dates
  const khataList = useMemo(() => {
    return branchTransactions.filter((tx) => !tx.is_settled);
  }, [branchTransactions]);

  // Date Navigation Helpers
  function handlePrevDay() {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split("T")[0]);
  }

  function handleNextDay() {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split("T")[0]);
  }

  function handleToday() {
    setSelectedDate(getTodayDateString());
  }

  // POS Cart Total
  const posCartTotal = useMemo(() => {
    let total = posCart.reduce((sum, item) => sum + item.product.rate * item.qty, 0);
    const customRate = parseFloat(customItemRate) || 0;
    const customQty = parseInt(customItemQty, 10) || 0;
    if (customItemName.trim() && customRate > 0 && customQty > 0) {
      total += customRate * customQty;
    }
    return total;
  }, [posCart, customItemName, customItemRate, customItemQty]);

  // Add product to POS cart
  function addProductToCart(product: CounterProduct) {
    setPosCart((prev) => {
      const idx = prev.findIndex((p) => p.product.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx].qty += 1;
        return copy;
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  function updateCartQty(productId: string, qty: number) {
    if (qty <= 0) {
      setPosCart((prev) => prev.filter((p) => p.product.id !== productId));
    } else {
      setPosCart((prev) =>
        prev.map((p) => (p.product.id === productId ? { ...p, qty } : p))
      );
    }
  }

  // Invoice Total Amount calculation
  const invTotalAmount = useMemo(() => {
    const g = parseFloat(invGovtFee) || 0;
    const s = parseFloat(invServiceCharge) || 0;
    const extra = invExtraItems.reduce(
      (sum, it) => sum + (parseFloat(it.govtFee) || 0) + (parseFloat(it.serviceCharge) || 0),
      0
    );
    return g + s + extra;
  }, [invGovtFee, invServiceCharge, invExtraItems]);

  // Split payment allocated values & helpers
  const allocatedCash = parseFloat(invCashAmount) || 0;
  const allocatedUpi = parseFloat(invUpiAmount) || 0;
  const allocatedCredit = parseFloat(invCreditAmount) || 0;
  const totalAllocated = allocatedCash + allocatedUpi + allocatedCredit;
  const allocationRemaining = invTotalAmount - totalAllocated;
  const isCreditActive = invIsCredit || (isSplitMode && allocatedCredit > 0);

  // Auto-sync payment allocation when total invoice amount changes
  useEffect(() => {
    const c = parseFloat(invCashAmount) || 0;
    const u = parseFloat(invUpiAmount) || 0;
    const k = parseFloat(invCreditAmount) || 0;

    // If only one allocation is active (or all empty), keep it synced to the new total
    if (k > 0 && c === 0 && u === 0) {
      setInvCreditAmount(String(invTotalAmount));
    } else if (u > 0 && c === 0 && k === 0) {
      setInvUpiAmount(String(invTotalAmount));
    } else if (c > 0 && u === 0 && k === 0) {
      setInvCashAmount(String(invTotalAmount));
    } else if (c === 0 && u === 0 && k === 0) {
      setInvCashAmount(String(invTotalAmount));
    }
  }, [invTotalAmount]);

  function handleSetAllCash() {
    setIsSplitMode(true);
    setInvPaymentMethod("Cash");
    setInvIsCredit(false);
    setInvCashAmount(String(invTotalAmount));
    setInvUpiAmount("0");
    setInvCreditAmount("0");
  }

  function handleSetAllUpi() {
    setIsSplitMode(true);
    setInvPaymentMethod("UPI");
    setInvIsCredit(false);
    setInvCashAmount("0");
    setInvUpiAmount(String(invTotalAmount));
    setInvCreditAmount("0");
  }

  function handleSetAllBank() {
    setIsSplitMode(true);
    setInvPaymentMethod("Bank Transfer");
    setInvIsCredit(false);
    setInvCashAmount("0");
    setInvUpiAmount(String(invTotalAmount));
    setInvCreditAmount("0");
  }

  function handleSetAllCredit() {
    setIsSplitMode(true);
    setInvPaymentMethod("Cash");
    setInvIsCredit(true);
    setInvCashAmount("0");
    setInvUpiAmount("0");
    setInvCreditAmount(String(invTotalAmount));
  }

  function handleToggleSplitMode() {
    // Keep split mode always on as requested
    setIsSplitMode(true);
  }

  function openInvoiceModal(mode: "citizen" | "counter" | "custom" = "citizen") {
    setEditingTxId(null);
    setInvMode(mode);
    setInvDate(selectedDate || getTodayDateString());
    setInvCustomerName("");
    setInvCustomerPhone("");
    setInvRefId(`INV-${Date.now().toString().slice(-6)}`);
    setInvPaymentMethod("Cash");
    setInvIsCredit(false);
    setIsSplitMode(true);

    setInvServiceId("");
    setInvServiceName("");
    setInvServiceCategory("Govt Portals");
    setInvServiceCharge("");
    setInvGovtFee("0");
    setInvWalletId("");
    setInvServiceNotes("");
    setInvExtraItems([]);

    setInvCart([]);
    setInvCustomItem("");
    setInvCustomRate("");
    setInvCustomQty("1");

    // Initialize empty until a service is chosen
    setInvCashAmount("");
    setInvUpiAmount("0");
    setInvCreditAmount("0");

    setInvCustomTitle("");
    setInvCustomAmount("");
    setInvCustomCategory("Service Request");
    setInvCustomNotes("");

    setShowInvoiceModal(true);
  }

  function openEditInvoiceModal(tx: AccountTransaction) {
    setEditingTxId(tx.id);
    setInvMode("citizen");
    setInvDate(tx.transaction_date || selectedDate || getTodayDateString());
    setInvCustomerName(tx.customer_name || "");
    setInvCustomerPhone(tx.customer_phone || "");
    setInvRefId(tx.reference_id || "");
    setInvServiceId("custom");
    setInvServiceName(tx.title || "");
    setInvServiceCategory("Govt Portals");
    if (Array.isArray(tx.items) && tx.items.length > 0) {
      const first = tx.items[0];
      setInvServiceName(first.service_name || tx.title || "");
      setInvGovtFee(String(first.online_payment ?? 0));
      setInvServiceCharge(String(first.charges ?? 0));
      setInvExtraItems(
        tx.items.slice(1).map((it, idx) => ({
          id: it.id || `extra-${Date.now()}-${idx}`,
          name: it.service_name || "",
          govtFee: String(it.online_payment ?? 0),
          serviceCharge: String(it.charges ?? 0),
        }))
      );
    } else {
      const govt = tx.govt_fee ?? 0;
      const svc = tx.service_charge ?? Math.max(0, (tx.amount || 0) - govt);
      setInvGovtFee(String(govt));
      setInvServiceCharge(String(svc));
      setInvExtraItems([]);
    }
    setInvWalletId("");
    setInvServiceNotes(tx.description || "");
    setIsSplitMode(true);

    if (tx.payment_split) {
      setInvCashAmount(String(tx.payment_split.cash || 0));
      setInvUpiAmount(String(tx.payment_split.upi || 0));
      setInvCreditAmount(String(tx.payment_split.credit || 0));
      setInvIsCredit((tx.payment_split.credit || 0) > 0);
      setInvPaymentMethod(tx.payment_method || "Cash");
    } else if (!tx.is_settled) {
      setInvIsCredit(true);
      setInvPaymentMethod("Cash");
      setInvCashAmount("0");
      setInvUpiAmount("0");
      setInvCreditAmount(String(tx.amount || 0));
    } else if (tx.payment_method === "UPI" || tx.payment_method === "Bank Transfer") {
      setInvIsCredit(false);
      setInvPaymentMethod(tx.payment_method);
      setInvCashAmount("0");
      setInvUpiAmount(String(tx.amount || 0));
      setInvCreditAmount("0");
    } else {
      setInvIsCredit(false);
      setInvPaymentMethod("Cash");
      setInvCashAmount(String(tx.amount || 0));
      setInvUpiAmount("0");
      setInvCreditAmount("0");
    }
    setShowInvoiceModal(true);
  }

  function handleSelectServicePreset(serviceId: string) {
    setInvServiceId(serviceId);
    if (!serviceId || serviceId === "custom") {
      setInvServiceName("");
      setInvServiceCategory("Govt Portals");
      setInvServiceCharge("");
      setInvCashAmount("");
    } else {
      const match = serviceCharges.find((s) => s.id === serviceId);
      if (match) {
        setInvServiceName(match.serviceName);
        setInvServiceCategory(match.category);
        setInvServiceCharge(String(match.defaultCharge));
      }
    }
  }

  function addInvProduct(product: CounterProduct) {
    setInvCart((prev) => {
      const idx = prev.findIndex((p) => p.product.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx].qty += 1;
        return copy;
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  function updateInvQty(productId: string, delta: number) {
    setInvCart((prev) => {
      return prev
        .map((p) => (p.product.id === productId ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0);
    });
  }

  // Submit and Record Invoice Transaction
  async function handleSaveInvoice(printSlip: boolean = false) {
    if (savingInvoice) return;
    if (invTotalAmount <= 0) {
      alert("Please enter a valid invoice amount greater than ₹0.");
      return;
    }

    let title = "";
    let description = "";
    let category: AccountCategory = "Service Request";
    let govtFee = 0;
    let serviceCharge = 0;
    let walletName: string | undefined = undefined;
    if (invWalletId) {
      const matchedWallet = wallets.find((w) => w.id === invWalletId);
      if (matchedWallet) {
        walletName = matchedWallet.name;
        const requestedFee = parseFloat(invGovtFee) || 0;
        if (requestedFee > 0 && (matchedWallet.balance <= 0 || matchedWallet.balance < requestedFee)) {
          alert(
            `Cannot save transaction: Selected bank/portal account (${matchedWallet.name}) has insufficient balance (₹${matchedWallet.balance}) to deduct official fee ₹${requestedFee}. Please deposit funds into bank/portal account first or choose another payment source.`
          );
          return;
        }
      }
    }

    if (invMode === "citizen") {
      if (!invServiceName.trim()) {
        alert("Please enter or select a service name.");
        return;
      }
      const validExtras = invExtraItems.filter((it) => it.name.trim());
      if (invExtraItems.some((it) => !it.name.trim() && ((parseFloat(it.govtFee) || 0) > 0 || (parseFloat(it.serviceCharge) || 0) > 0))) {
        alert("Please enter a Service Name for every added item.");
        return;
      }
      const primaryGovt = parseFloat(invGovtFee) || 0;
      const primarySvc = parseFloat(invServiceCharge) || 0;
      govtFee = primaryGovt + validExtras.reduce((sum, it) => sum + (parseFloat(it.govtFee) || 0), 0);
      serviceCharge = primarySvc + validExtras.reduce((sum, it) => sum + (parseFloat(it.serviceCharge) || 0), 0);
      title = validExtras.length > 0
        ? `${invServiceName.trim()} + ${validExtras.length} more`
        : invServiceName.trim();
      category = "Service Request";
      description = validExtras.length > 0
        ? [invServiceName.trim(), ...validExtras.map((it) => it.name.trim())].join(", ") +
          (invServiceNotes.trim() ? ` — ${invServiceNotes.trim()}` : "")
        : invServiceNotes.trim();
    } else if (invMode === "counter") {
      if (invCart.length === 0 && (!invCustomItem.trim() || !invCustomRate)) {
        alert("Please select at least one item from the catalog or add a custom item.");
        return;
      }
      category = "Counter Sale";
      const itemsList = invCart
        .map((p) => `${p.product.name} (x${p.qty})`)
        .concat(
          invCustomItem.trim()
            ? [`${invCustomItem.trim()} (x${invCustomQty || 1})`]
            : []
        );
      description = itemsList.join(", ");
      title =
        invCart.length === 1 && !invCustomItem.trim()
          ? `${invCart[0].product.name} (x${invCart[0].qty})`
          : `Counter Bill: ${itemsList.length} items`;
      govtFee = 0;
      serviceCharge = invTotalAmount;
    } else {
      if (!invCustomTitle.trim()) {
        alert("Please enter an invoice or service title.");
        return;
      }
      title = invCustomTitle.trim();
      category = invCustomCategory;
      description = invCustomNotes.trim() || "Custom Invoice";
      govtFee = 0;
      serviceCharge = invTotalAmount;
    }

    let paymentMethodToSave: PaymentMethod = invPaymentMethod;
    let isSettledToSave = !invIsCredit;
    let paymentSplitToSave: PaymentSplit | undefined = undefined;

    if (isSplitMode) {
      if (Math.abs(totalAllocated - invTotalAmount) > 0.01) {
        alert(
          `Payment breakdown (₹${totalAllocated.toFixed(2)}) does not match Total Payable (₹${invTotalAmount.toFixed(2)}). Please allocate remaining ₹${allocationRemaining.toFixed(2)} to Cash, UPI, or Khata.`
        );
        return;
      }

      if (allocatedCredit > 0) {
        const trimmedName = invCustomerName.trim();
        if (!trimmedName || trimmedName.toLowerCase() === "walk-in customer" || trimmedName.toLowerCase() === "walk-in") {
          alert("Customer Name is required when Khata Due is included in payment allocation so customer accounts and WhatsApp payment reminders can be tracked.");
          return;
        }
        const cleanPhone = invCustomerPhone.trim().replace(/\D/g, "");
        if (cleanPhone.length < 10) {
          alert("A valid 10-digit Customer Mobile Phone number is required when Khata Due is included in payment allocation to send WhatsApp payment reminders.");
          return;
        }
      }

      paymentSplitToSave = {
        cash: allocatedCash,
        upi: allocatedUpi,
        credit: allocatedCredit,
      };
      paymentMethodToSave =
        allocatedCredit > 0 && allocatedCash === 0 && allocatedUpi === 0
          ? "Cash"
          : allocatedUpi > 0 && allocatedCash === 0 && allocatedCredit === 0
          ? "UPI"
          : "Cash";
      isSettledToSave = allocatedCredit <= 0;
    } else {
      // Credit (Khata) transactions strictly require Customer Name & valid Mobile Phone for WhatsApp reminders
      if (invIsCredit) {
        const trimmedName = invCustomerName.trim();
        if (!trimmedName || trimmedName.toLowerCase() === "walk-in customer" || trimmedName.toLowerCase() === "walk-in") {
          alert("Customer Name is required for Credit (Khata) transactions so customer accounts and WhatsApp payment reminders can be tracked.");
          return;
        }
        const cleanPhone = invCustomerPhone.trim().replace(/\D/g, "");
        if (cleanPhone.length < 10) {
          alert("A valid 10-digit Customer Mobile Phone number is required for Credit (Khata) transactions to send WhatsApp payment reminders.");
          return;
        }
      }

      paymentSplitToSave = invIsCredit
        ? { cash: 0, upi: 0, credit: invTotalAmount }
        : invPaymentMethod === "UPI"
        ? { cash: 0, upi: invTotalAmount, credit: 0 }
        : { cash: invTotalAmount, upi: 0, credit: 0 };
      paymentMethodToSave = invPaymentMethod;
      isSettledToSave = !invIsCredit;
    }

    const builtItems = [
      {
        id: "it-1",
        service_name: invServiceName.trim(),
        wallet_id: invWalletId || "",
        wallet_name: walletName || "",
        online_payment: parseFloat(invGovtFee) || 0,
        charges: parseFloat(invServiceCharge) || 0,
        total: (parseFloat(invGovtFee) || 0) + (parseFloat(invServiceCharge) || 0),
      },
      ...invExtraItems
        .filter((it) => it.name.trim())
        .map((it, idx) => {
          const g = parseFloat(it.govtFee) || 0;
          const s = parseFloat(it.serviceCharge) || 0;
          return {
            id: it.id || `it-${idx + 2}`,
            service_name: it.name.trim(),
            wallet_id: "",
            wallet_name: "",
            online_payment: g,
            charges: s,
            total: g + s,
          };
        }),
    ];

    setSavingInvoice(true);
    try {
      if (editingTxId) {
        const prevTx = transactions.find((t) => t.id === editingTxId);
        const updatedTx = await updateAccountTransaction(editingTxId, {
          transaction_date: invDate || selectedDate,
          category,
          title,
          description,
          amount: invTotalAmount,
          govt_fee: govtFee,
          service_charge: serviceCharge,
          payment_method: paymentMethodToSave,
          reference_id: invRefId.trim() || `INV-${Date.now().toString().slice(-6)}`,
          customer_name: invCustomerName.trim() || "Walk-in Customer",
          customer_phone: invCustomerPhone.trim() || undefined,
          is_settled: isSettledToSave,
          payment_split: paymentSplitToSave,
          items: builtItems,
          wallet_name: walletName,
        });
        // Adjust Bank wallet if UPI portion changed on edit
        const oldUpi = prevTx
          ? prevTx.payment_split
            ? Number(prevTx.payment_split.upi) || 0
            : prevTx.is_settled && (prevTx.payment_method === "UPI" || prevTx.payment_method === "Bank Transfer")
            ? Number(prevTx.amount) || 0
            : 0
          : 0;
        const newUpi = paymentSplitToSave
          ? Number(paymentSplitToSave.upi) || 0
          : isSettledToSave && (paymentMethodToSave === "UPI" || paymentMethodToSave === "Bank Transfer")
          ? invTotalAmount
          : 0;
        const upiDelta = Number((newUpi - oldUpi).toFixed(2));
        if (upiDelta > 0) {
          await creditBankWallet(upiDelta);
        } else if (upiDelta < 0) {
          const bankW = findBankWallet(wallets);
          if (bankW) {
            await deductPortalWallet(bankW.id, Math.abs(upiDelta));
          }
        }
        // Adjust portal/Bank wallet if govt_fee or wallet_name changed on edit
        const oldGovt = prevTx ? Number(prevTx.govt_fee) || 0 : 0;
        const newGovt = Number(govtFee) || 0;
        const oldWalletName = (prevTx?.wallet_name || "").trim();
        const newWalletName = (walletName || "").trim();
        const oldWallet = oldWalletName
          ? wallets.find((w) => w.name.toLowerCase() === oldWalletName.toLowerCase())
          : undefined;
        const newWallet = newWalletName
          ? wallets.find((w) => w.name.toLowerCase() === newWalletName.toLowerCase())
          : undefined;
        if (oldWallet?.id && newWallet?.id && oldWallet.id === newWallet.id) {
          const feeDelta = Number((newGovt - oldGovt).toFixed(2));
          if (feeDelta > 0) {
            await deductPortalWallet(newWallet.id, feeDelta);
          } else if (feeDelta < 0) {
            const bankW = findBankWallet(wallets);
            if (bankW && newWallet.id === bankW.id) {
              await creditBankWallet(Math.abs(feeDelta));
            } else {
              await supabase
                .from("portal_wallets")
                .update({ balance: Number((newWallet.balance + Math.abs(feeDelta)).toFixed(2)) })
                .eq("id", newWallet.id);
            }
          }
        } else {
          const bankW = findBankWallet(wallets);
          if (oldWallet && oldGovt > 0) {
            if (bankW && oldWallet.id === bankW.id) {
              await creditBankWallet(oldGovt);
            } else {
              await supabase
                .from("portal_wallets")
                .update({ balance: Number((oldWallet.balance + oldGovt).toFixed(2)) })
                .eq("id", oldWallet.id);
            }
          }
          if (newWallet && newGovt > 0) {
            await deductPortalWallet(newWallet.id, newGovt);
          }
        }
        const refreshedAfterEdit = await getPortalWallets();
        setWallets(refreshedAfterEdit);
        setTransactions((prev) =>
          prev.map((t) => (t.id === editingTxId ? updatedTx : t))
        );
        setEditingTxId(null);
        setShowInvoiceModal(false);
        if (printSlip) {
          handlePrintTxInvoice(updatedTx);
        }
        return;
      }

      const newTx = await createAccountTransaction({
        transaction_date: invDate || selectedDate,
        type: "income",
        category,
        title,
        description,
        amount: invTotalAmount,
        govt_fee: govtFee,
        service_charge: serviceCharge,
        payment_method: paymentMethodToSave,
        reference_id: invRefId.trim() || `INV-${Date.now().toString().slice(-6)}`,
        customer_name: invCustomerName.trim() || "Walk-in Customer",
        customer_phone: invCustomerPhone.trim() || undefined,
        is_settled: isSettledToSave,
        payment_split: paymentSplitToSave,
        items: builtItems,
        wallet_name: walletName,
        employee_id: "emp-owner",
        employee_name: "Admin (Owner)",
      });

      // Deduct from portal wallet if applicable
      if (invWalletId && govtFee > 0) {
        try {
          await deductPortalWallet(invWalletId, govtFee);
          setWallets((prev) =>
            prev.map((w) =>
              w.id === invWalletId
                ? { ...w, balance: Math.max(0, w.balance - govtFee) }
                : w
            )
          );
        } catch (we) {
          console.warn("Wallet deduct notice:", we);
        }
      }

      // Automatically credit incoming UPI / Bank Transfer amount to the Bank wallet
      const incomingUpiAmt = paymentSplitToSave
        ? Number(paymentSplitToSave.upi) || 0
        : isSettledToSave && (paymentMethodToSave === "UPI" || paymentMethodToSave === "Bank Transfer")
        ? invTotalAmount
        : 0;
      if (incomingUpiAmt > 0) {
        try {
          const updatedBank = await creditBankWallet(incomingUpiAmt);
          if (updatedBank) {
            setWallets((prev) => prev.map((w) => (w.id === updatedBank.id ? updatedBank : w)));
          }
        } catch (be) {
          console.warn("Bank UPI credit notice:", be);
        }
      }

      setTransactions((prev) =>
        prev.some((t) => t.id === newTx.id) ? prev : [newTx, ...prev]
      );
      setShowInvoiceModal(false);

      if (printSlip) {
        handlePrintTxInvoice(newTx);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to record invoice transaction.");
    } finally {
      setSavingInvoice(false);
    }
  }

  // Print Invoice / Cash Receipt Slip
  function handlePrintTxInvoice(tx: AccountTransaction) {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const formattedDate = new Date(tx.created_at || tx.transaction_date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const isDue = !tx.is_settled;
    const invNumber = tx.reference_id || `INV-${tx.id.slice(-6).toUpperCase()}`;

    const numGovtFee =
      typeof tx.govt_fee === "number"
        ? tx.govt_fee
        : parseFloat(String(tx.govt_fee || 0)) || 0;

    let numServiceCharge =
      typeof tx.service_charge === "number"
        ? tx.service_charge
        : parseFloat(String(tx.service_charge || 0)) || 0;

    // Check if fee breakdown is encoded in description (legacy records)
    let extractedGovtFee = numGovtFee;
    let extractedServiceFee = numServiceCharge;
    if (extractedGovtFee === 0 && tx.description) {
      const gMatch = tx.description.match(/Official Fee[:\s]*₹?\s*(\d+(?:\.\d+)?)/i);
      if (gMatch) extractedGovtFee = parseFloat(gMatch[1]);
      const sMatch = tx.description.match(/Service (?:Fee|Charge)[:\s]*₹?\s*(\d+(?:\.\d+)?)/i);
      if (sMatch) extractedServiceFee = parseFloat(sMatch[1]);
    }

    const hasGovtFee = extractedGovtFee > 0;
    const finalGovtFee = extractedGovtFee;
    const finalServiceFee =
      extractedServiceFee > 0
        ? extractedServiceFee
        : hasGovtFee
        ? Math.max(0, tx.amount - finalGovtFee)
        : tx.amount;

    // Clean up description: remove internal category tags and serialized fee strings
    let cleanDesc = (tx.description || "").trim();
    cleanDesc = cleanDesc.replace(/Category:[^|]+(\|)?/gi, "").trim();
    cleanDesc = cleanDesc.replace(/Official Fee:[^|]+(\|)?/gi, "").trim();
    cleanDesc = cleanDesc.replace(/Service (?:Fee|Charge):[^|]+/gi, "").trim();
    cleanDesc = cleanDesc.replace(/^[|\s-]+|[|\s-]+$/g, "").trim();
    if (
      cleanDesc.toLowerCase() === tx.title.toLowerCase() ||
      cleanDesc.toLowerCase().startsWith("category:") ||
      cleanDesc.toLowerCase() === "custom invoice" ||
      cleanDesc.toLowerCase() === "counter bill" ||
      cleanDesc.toLowerCase() === "counter sale"
    ) {
      cleanDesc = "";
    }

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <title>Receipt - ${invNumber} - ${centerProfile.name}</title>
          <style id="dynamic-page-style">
            @page { size: 80mm auto; margin: 3mm; }
            @media print {
              body { width: 72mm; margin: 0 auto !important; }
            }
          </style>
          <style>
            * { box-sizing: border-box; }
            @media print {
              .no-print { display: none !important; }
              body { background: #fff !important; padding: 0 !important; margin: 0 auto !important; }
              .receipt-wrap { box-shadow: none !important; border: none !important; margin: 0 auto !important; }
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
              color: #000;
              background: #f1f5f9;
              margin: 0;
              padding: 12px;
              display: flex;
              flex-direction: column;
              align-items: center;
            }
            .no-print-bar {
              width: 100%;
              max-width: 440px;
              background: #0f172a;
              color: #f8fafc;
              padding: 8px 12px;
              border-radius: 8px;
              margin-bottom: 12px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              flex-wrap: wrap;
              box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .mode-btn {
              background: #1e293b;
              color: #94a3b8;
              border: 1px solid #334155;
              padding: 4px 8px;
              border-radius: 5px;
              font-size: 11px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.15s;
            }
            .mode-btn.active {
              background: #0284c7;
              color: #fff;
              border-color: #38bdf8;
            }
            .print-btn {
              background: #059669;
              color: #fff;
              border: none;
              padding: 5px 12px;
              border-radius: 5px;
              font-size: 11px;
              font-weight: bold;
              cursor: pointer;
            }
            .receipt-wrap {
              background: #fff;
              box-shadow: 0 4px 16px rgba(0,0,0,0.08);
              transition: width 0.2s;
            }
            .receipt-80mm {
              width: 72mm;
              padding: 6px;
              font-size: 11px;
              line-height: 1.35;
            }
            .receipt-58mm {
              width: 48mm;
              padding: 4px;
              font-size: 9.5px;
              line-height: 1.25;
            }
            .receipt-a4 {
              width: 140mm;
              padding: 20px;
              font-size: 12px;
              line-height: 1.45;
              border: 1.5px solid #000;
              border-radius: 4px;
            }
            .center { text-align: center; }
            .right { text-align: right; }
            .bold { font-weight: bold; }
            .title { font-size: 16px; font-weight: 900; letter-spacing: 0.8px; margin-bottom: 2px; }
            .receipt-58mm .title { font-size: 13px; }
            .receipt-a4 .title { font-size: 20px; }
            .subtitle { font-size: 9px; color: #444; margin-bottom: 5px; }
            .receipt-58mm .subtitle { font-size: 8px; }
            .receipt-a4 .subtitle { font-size: 11px; }
            .divider { border-top: 1px dashed #777; margin: 6px 0; }
            .divider-double { border-top: 2px solid #000; margin: 6px 0; }
            .meta-table { width: 100%; font-size: 10px; margin-bottom: 4px; }
            .receipt-58mm .meta-table { font-size: 9px; }
            .receipt-a4 .meta-table { font-size: 11px; }
            .meta-table td { padding: 1.5px 0; vertical-align: top; }
            .items-table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 10.5px; }
            .receipt-58mm .items-table { font-size: 9px; }
            .receipt-a4 .items-table { font-size: 11.5px; }
            .items-table th { border-bottom: 1.5px solid #000; padding: 4px 0; text-align: left; }
            .items-table td { padding: 3px 0; vertical-align: top; }
            .total-row { font-size: 13px; font-weight: 900; }
            .receipt-58mm .total-row { font-size: 11.5px; }
            .receipt-a4 .total-row { font-size: 15px; }
            .badge {
              display: inline-block;
              padding: 2px 7px;
              border-radius: 3px;
              font-weight: 900;
              font-size: 10px;
              border: 1.5px solid #000;
              letter-spacing: 0.5px;
            }
            .footer { font-size: 9px; text-align: center; margin-top: 10px; color: #444; }
            .receipt-a4 .footer { font-size: 10.5px; margin-top: 16px; }
          </style>
        </head>
        <body>
          <div class="no-print-bar no-print">
            <div style="font-size: 11px; font-weight: 600;">Paper Format:</div>
            <div style="display: flex; gap: 4px;">
              <button type="button" class="mode-btn active" data-mode="80mm" onclick="setPrinterMode('80mm')">80mm Thermal</button>
              <button type="button" class="mode-btn" data-mode="58mm" onclick="setPrinterMode('58mm')">58mm Thermal</button>
              <button type="button" class="mode-btn" data-mode="a4" onclick="setPrinterMode('a4')">A4 / A5 Slip</button>
            </div>
            <button type="button" class="print-btn" onclick="window.print()">🖨️ Print Slip</button>
          </div>

          <div id="receipt-container" class="receipt-wrap receipt-80mm">
            <div class="center">
              <div class="title">${centerProfile.name}</div>
              <div class="subtitle">E-Services • CSC • Citizen Portals • Xerox & Printing</div>
              <div class="bold" style="font-size: 11px; text-transform: uppercase;">CASH RECEIPT</div>
            </div>

            <div class="divider"></div>

            <table class="meta-table">
              <tr>
                <td><strong>Invoice #:</strong> ${invNumber}</td>
                <td class="right"><strong>Date:</strong> ${formattedDate}</td>
              </tr>
              <tr>
                <td><strong>Customer:</strong> ${tx.customer_name || "Walk-in Customer"}</td>
                <td class="right"><strong>Phone:</strong> ${tx.customer_phone || "—"}</td>
              </tr>
              <tr>
                <td><strong>Payment:</strong> ${tx.payment_method}</td>
                <td class="right">
                  <span class="badge">${isDue ? "UNPAID (DUE)" : "PAID"}</span>
                </td>
              </tr>
            </table>

            <div class="divider"></div>

            ${
              tx.items && tx.items.length > 0
                ? `
            <table class="items-table">
              <thead>
                <tr>
                  <th style="width: 18px;">#</th>
                  <th>Service / Item</th>
                  <th class="right">Online Fee</th>
                  <th class="right">Charges</th>
                  <th class="right">Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                ${tx.items
                  .map(
                    (it, idx) => `
                <tr style="border-bottom: 0.5px solid #eee;">
                  <td style="font-weight: bold; color: #555; vertical-align: top;">${idx + 1}</td>
                  <td>
                    <div class="bold" style="font-size: 10.5px; color: #000;">${it.service_name}</div>
                    ${it.wallet_name ? `<div style="font-size: 8px; color: #666;">Wallet: ${it.wallet_name}</div>` : ""}
                  </td>
                  <td class="right" style="font-size: 10px; color: #333; vertical-align: top;">₹${(it.online_payment || 0).toFixed(2)}</td>
                  <td class="right" style="font-size: 10px; color: #333; vertical-align: top;">₹${(it.charges || 0).toFixed(2)}</td>
                  <td class="right bold" style="font-size: 10.5px; vertical-align: top;">₹${(it.total || ((it.online_payment || 0) + (it.charges || 0))).toFixed(2)}</td>
                </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>

            <div class="divider-double"></div>

            <table style="width: 100%; font-size: 10.5px;">
              ${extractedGovtFee > 0 ? `
              <tr>
                <td>Official / Online Fee (Pass-through):</td>
                <td class="right">₹${extractedGovtFee.toFixed(2)}</td>
              </tr>
              ` : ""}
              <tr>
                <td>Center Processing Charges:</td>
                <td class="right">₹${extractedServiceFee.toFixed(2)}</td>
              </tr>
              <tr class="total-row" style="font-size: 13px; font-weight: 900;">
                <td style="padding-top: 4px;">NET TOTAL:</td>
                <td class="right" style="padding-top: 4px;">₹${tx.amount.toFixed(2)}</td>
              </tr>
            </table>

            ${tx.payment_split ? `
            <div class="divider"></div>
            <table style="width: 100%; font-size: 10px; margin-top: 2px;">
              <tr style="font-weight: bold; color: #333; text-transform: uppercase;">
                <td colspan="2">Payment Details:</td>
              </tr>
              ${tx.payment_split.cash > 0 ? `<tr><td>&bull; Cash Paid:</td><td class="right font-mono">₹${tx.payment_split.cash.toFixed(2)}</td></tr>` : ""}
              ${tx.payment_split.upi > 0 ? `<tr><td>&bull; UPI / Online:</td><td class="right font-mono">₹${tx.payment_split.upi.toFixed(2)}</td></tr>` : ""}
              ${tx.payment_split.credit > 0 ? `<tr style="color: #b91c1c; font-weight: bold;"><td>&bull; Khata Due:</td><td class="right font-mono">₹${tx.payment_split.credit.toFixed(2)}</td></tr>` : ""}
            </table>
            ` : ""}
            `
                : `
            <table class="items-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th class="right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                ${
                  hasGovtFee
                    ? `
                <tr>
                  <td colspan="2" style="padding-top: 4px; padding-bottom: 2px;">
                    <div class="bold" style="font-size: 11.5px; color: #000;">${escapeHtml(tx.title)}</div>
                    ${cleanDesc ? `<div style="font-size: 9px; color: #555; margin-top: 1px;">${escapeHtml(cleanDesc)}</div>` : ""}
                  </td>
                </tr>
                <tr style="color: #222;">
                  <td style="padding-left: 10px; font-size: 10.5px; padding-top: 2px; padding-bottom: 2px;">&bull; Official / Portal Fee</td>
                  <td class="right" style="font-size: 10.5px; padding-top: 2px; padding-bottom: 2px; white-space: nowrap;">₹${finalGovtFee.toFixed(2)}</td>
                </tr>
                <tr style="color: #222;">
                  <td style="padding-left: 10px; font-size: 10.5px; padding-top: 2px; padding-bottom: 2px;">&bull; Center Processing Fee</td>
                  <td class="right" style="font-size: 10.5px; padding-top: 2px; padding-bottom: 2px; white-space: nowrap;">₹${finalServiceFee.toFixed(2)}</td>
                </tr>
                `
                    : `
                <tr>
                  <td style="padding-top: 3px; padding-bottom: 3px;">
                    <div class="bold" style="font-size: 11.5px; color: #000;">${escapeHtml(tx.title)}</div>
                    ${cleanDesc && cleanDesc !== tx.title ? `<div style="font-size: 9px; color: #555; margin-top: 1px;">${escapeHtml(cleanDesc)}</div>` : ""}
                  </td>
                  <td class="right bold" style="font-size: 11px; white-space: nowrap; vertical-align: top; padding-top: 3px;">₹${tx.amount.toFixed(2)}</td>
                </tr>
                `
                }
              </tbody>
            </table>

            <div class="divider-double"></div>

            <table style="width: 100%; font-size: 11px;">
              <tr class="total-row">
                <td>NET TOTAL:</td>
                <td class="right">₹${tx.amount.toFixed(2)}</td>
              </tr>
            </table>
            `
            }

            <div class="divider"></div>

            <div class="footer">
              <p>Thank you for choosing ${escapeHtml(centerProfile.name)}!</p>
              <p style="font-size: 8px; margin-top: 3px;">Computer generated receipt • No signature required</p>
            </div>
          </div>

          <script>
            function setPrinterMode(mode) {
              try { localStorage.setItem('dd_receipt_mode', mode); } catch (e) {}
              var container = document.getElementById('receipt-container');
              if (container) {
                container.className = 'receipt-wrap receipt-' + mode;
              }
              document.querySelectorAll('.mode-btn').forEach(function(btn) {
                if (btn.getAttribute('data-mode') === mode) {
                  btn.classList.add('active');
                } else {
                  btn.classList.remove('active');
                }
              });

              var pageStyle = document.getElementById('dynamic-page-style');
              if (pageStyle) {
                if (mode === '58mm') {
                  pageStyle.innerHTML = '@page { size: 58mm auto; margin: 2mm; } @media print { body { width: 48mm; margin: 0 auto !important; } }';
                } else if (mode === 'a4') {
                  pageStyle.innerHTML = '@page { size: A4 portrait; margin: 15mm; } @media print { body { width: 140mm; margin: 0 auto !important; } }';
                } else {
                  pageStyle.innerHTML = '@page { size: 80mm auto; margin: 3mm; } @media print { body { width: 72mm; margin: 0 auto !important; } }';
                }
              }
            }

            window.onload = function() {
              var saved = '80mm';
              try { saved = localStorage.getItem('dd_receipt_mode') || '80mm'; } catch(e) {}
              setPrinterMode(saved);
              setTimeout(function() { window.print(); }, 250);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  }

  // Submit Expense
  async function handleSaveExpense(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(expAmount);
    if (!expTitle.trim() || isNaN(amt) || amt <= 0) {
      alert("Please provide an expense title and valid amount.");
      return;
    }
    setSavingExp(true);
    try {
      const newTx = await createAccountTransaction({
        transaction_date: selectedDate,
        type: "expense",
        category: expCategory,
        title: expTitle.trim(),
        description: expDesc.trim(),
        amount: amt,
        payment_method: expMethod,
        is_settled: true,
        employee_id: "emp-owner",
        employee_name: "Admin (Owner)",
      });
      setTransactions((prev) => [newTx, ...prev]);
      // Deduct Bank wallet when expense is paid via UPI / Bank Transfer
      if (expMethod === "UPI" || expMethod === "Bank Transfer") {
        const bankW = findBankWallet(wallets);
        if (bankW) {
          try {
            await deductPortalWallet(bankW.id, amt);
            setWallets((prev) =>
              prev.map((w) => (w.id === bankW.id ? { ...w, balance: Math.max(0, w.balance - amt) } : w))
            );
          } catch {}
        }
      }
      setShowExpenseModal(false);
      setExpTitle("");
      setExpAmount("");
      setExpDesc("");
    } catch (err) {
      console.error(err);
      alert("Failed to save expense.");
    } finally {
      setSavingExp(false);
    }
  }

  // Submit Counter POS Quick Sale
  async function handleSaveCounterSale(e: React.FormEvent) {
    e.preventDefault();
    if (posCart.length === 0 && (!customItemName.trim() || !customItemRate)) {
      alert("Please add at least one item to the cart.");
      return;
    }

    // Credit (Khata / Udhar) transactions strictly require Customer Name & valid Mobile Phone for WhatsApp reminders
    if (posIsCredit) {
      const trimmedName = posCustomerName.trim();
      if (!trimmedName || trimmedName.toLowerCase() === "walk-in customer" || trimmedName.toLowerCase() === "walk-in") {
        alert("Customer Name is required for Credit / Udhar (Khata) sales so customer accounts and WhatsApp payment reminders can be tracked.");
        return;
      }
      const cleanPhone = posCustomerPhone.trim().replace(/\D/g, "");
      if (cleanPhone.length < 10) {
        alert("A valid 10-digit Customer Mobile Phone number is required for Credit / Udhar (Khata) sales to send WhatsApp payment reminders.");
        return;
      }
    }

    setSavingPos(true);
    try {
      const itemsDesc = posCart
        .map((p) => `${p.product.name} (x${p.qty})`)
        .concat(
          customItemName.trim()
            ? [`${customItemName.trim()} (x${customItemQty || 1})`]
            : []
        )
        .join(", ");

      const mainTitle =
        posCart.length === 1 && !customItemName.trim()
          ? `${posCart[0].product.name} (x${posCart[0].qty})`
          : `Counter Sale: ${posCart.length + (customItemName.trim() ? 1 : 0)} items`;

      const newTx = await createAccountTransaction({
        transaction_date: selectedDate,
        type: "income",
        category: "Counter Sale",
        title: mainTitle,
        description: itemsDesc,
        amount: posCartTotal,
        govt_fee: 0,
        service_charge: posCartTotal,
        payment_method: posMethod,
        customer_name: posCustomerName.trim() || "Walk-in Customer",
        customer_phone: posCustomerPhone.trim(),
        is_settled: !posIsCredit,
        employee_id: "emp-owner",
        employee_name: "Admin (Owner)",
      });

      setTransactions((prev) => [newTx, ...prev]);
      // Credit Bank wallet when Counter POS sale is paid via UPI / Bank Transfer
      if (!posIsCredit && (posMethod === "UPI" || posMethod === "Bank Transfer")) {
        try {
          const updatedBank = await creditBankWallet(posCartTotal);
          if (updatedBank) setWallets((prev) => prev.map((w) => (w.id === updatedBank.id ? updatedBank : w)));
        } catch {}
      }
      setPosCart([]);
      setCustomItemName("");
      setCustomItemRate("");
      setCustomItemQty("1");
      setPosCustomerName("");
      setPosCustomerPhone("");
      setPosIsCredit(false);
      setShowCounterModal(false);
    } catch (err) {
      console.error(err);
      alert("Failed to record counter sale.");
    } finally {
      setSavingPos(false);
    }
  }

  // Submit Wallet Top-up
  async function handleSaveTopup(e: React.FormEvent) {
    e.preventDefault();
    if (!targetWallet) return;
    const amt = parseFloat(topupAmount);
    if (isNaN(amt) || amt <= 0) {
      alert("Please enter a valid top-up amount.");
      return;
    }
    setSavingTopup(true);
    try {
      const updated = await topupPortalWallet(targetWallet.id, amt, topupMethod, topupSource);
      setWallets((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      await loadData();
      setShowTopupModal(false);
      setTargetWallet(null);
    } catch (err) {
      console.error(err);
      alert("Failed to top-up wallet.");
    } finally {
      setSavingTopup(false);
    }
  }

  function openPartialPayModal(tx: AccountTransaction) {
    const due = tx.payment_split
      ? Math.max(0, Number(tx.payment_split.credit) || 0)
      : Number(tx.amount) || 0;
    setPartialPayTx(tx);
    setPartialPayAmount(due > 0 ? String(due) : "");
    setPartialPayMethod("Cash");
  }

  async function handleSubmitPartialPay(e: React.FormEvent) {
    e.preventDefault();
    if (!partialPayTx) return;
    const tx = partialPayTx;
    const oldCash = Number(tx.payment_split?.cash) || 0;
    const oldUpi = Number(tx.payment_split?.upi) || 0;
    const currentDue = tx.payment_split
      ? Math.max(0, Number(tx.payment_split.credit) || 0)
      : Number(tx.amount) || 0;
    const payAmt = Number(partialPayAmount);
    if (!Number.isFinite(payAmt) || payAmt <= 0) {
      alert("Please enter a valid payment amount greater than ₹0.");
      return;
    }
    if (payAmt > currentDue) {
      alert(`Payment amount cannot exceed remaining due (₹${currentDue.toFixed(2)}).`);
      return;
    }
    const remainingCredit = Math.max(0, Number((currentDue - payAmt).toFixed(2)));
    const isNowSettled = remainingCredit <= 0;
    const newSplit: PaymentSplit = {
      cash: Number((oldCash + (partialPayMethod === "Cash" ? payAmt : 0)).toFixed(2)),
      upi: Number((oldUpi + (partialPayMethod === "UPI" || partialPayMethod === "Bank Transfer" ? payAmt : 0)).toFixed(2)),
      credit: remainingCredit,
    };

    setSavingPartialPay(true);
    try {
      const updated = await updateAccountTransaction(tx.id, {
        is_settled: isNowSettled,
        payment_method: isNowSettled ? partialPayMethod : tx.payment_method,
        payment_split: newSplit,
      });
      if (partialPayMethod === "UPI" || partialPayMethod === "Bank Transfer") {
        const updatedBank = await creditBankWallet(payAmt);
        if (updatedBank) {
          setWallets((prev) => prev.map((w) => (w.id === updatedBank.id ? updatedBank : w)));
        }
      }
      setTransactions((prev) =>
        prev.map((t) => (t.id === tx.id ? updated || { ...t, is_settled: isNowSettled, payment_split: newSplit } : t))
      );
      setPartialPayTx(null);
      setPartialPayAmount("");
    } catch (err: any) {
      console.error(err);
      alert("Failed to record partial payment: " + (err?.message || err));
    } finally {
      setSavingPartialPay(false);
    }
  }

  // Settle Credit (Mark as Paid)
  async function handleSettleCredit(txId: string, method: PaymentMethod) {
    setSettlingId(txId);
    try {
      const existing = transactions.find((t) => t.id === txId);
      const settledAmount = existing?.payment_split
        ? Number(existing.payment_split.credit) || 0
        : Number(existing?.amount) || 0;
      const updated = await settleTransaction(txId, method);
      if (method === "UPI" || method === "Bank Transfer") {
        if (settledAmount > 0) {
          const updatedBank = await creditBankWallet(settledAmount);
          if (updatedBank) setWallets((prev) => prev.map((w) => (w.id === updatedBank.id ? updatedBank : w)));
        }
      }
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId
            ? updated || { ...t, is_settled: true, payment_method: method }
            : t
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to settle transaction.");
    } finally {
      setSettlingId(null);
    }
  }

  // Delete transaction (and revert any associated Bank / portal wallet effect)
  async function handleDeleteTx(id: string) {
    if (!confirm("Are you sure you want to delete this transaction record?")) return;
    try {
      const tx = transactions.find((t) => t.id === id);
      await deleteAccountTransaction(id);
      if (tx) {
        const bankW = findBankWallet(wallets);
        if (tx.type === "income") {
          const upiAmt = tx.payment_split
            ? Number(tx.payment_split.upi) || 0
            : tx.is_settled && (tx.payment_method === "UPI" || tx.payment_method === "Bank Transfer")
            ? Number(tx.amount) || 0
            : 0;
          if (upiAmt > 0 && bankW) {
            await deductPortalWallet(bankW.id, upiAmt);
          }
          if (tx.wallet_name && (Number(tx.govt_fee) || 0) > 0) {
            const w = wallets.find((wal) => wal.name.toLowerCase() === (tx.wallet_name || "").toLowerCase());
            const feeAmt = Number(tx.govt_fee) || 0;
            if (w && w.id === bankW?.id) {
              await creditBankWallet(feeAmt);
            } else if (w) {
              await supabase
                .from("portal_wallets")
                .update({ balance: Number((w.balance + feeAmt).toFixed(2)) })
                .eq("id", w.id);
            }
          }
        } else if (tx.type === "expense" && (tx.payment_method === "UPI" || tx.payment_method === "Bank Transfer")) {
          if (bankW) {
            await creditBankWallet(Number(tx.amount) || 0);
          }
        } else if (tx.type === "portal_topup" && tx.wallet_name) {
          await deductPortalWallet(tx.wallet_name, Number(tx.amount) || 0);
        }
        const refreshedWallets = await getPortalWallets();
        setWallets(refreshedWallets);
      }
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  }

  // Print Daily Closing Slip
  function handleShareWhatsAppEOD() {
    if (!requireProFeature("WhatsApp EOD Closing Report")) return;
    const netLabel = summary.netShopProfit >= 0 ? "Net Profit" : "Net Loss";
    const netDisplay =
      summary.netShopProfit < 0
        ? `-₹${Math.abs(summary.netShopProfit).toFixed(0)}`
        : `₹${summary.netShopProfit.toFixed(0)}`;
    const walletLines = wallets
      .map((w) => `• ${w.name}: ₹${w.balance.toLocaleString("en-IN")}`)
      .join("\n");
    const msg = [
      `*${centerProfile.name || "DenBooks"} — EOD Closing Report*`,
      `📅 Date: ${selectedDate}`,
      ``,
      `Opening Balance: ₹${summary.openingBalance.toFixed(0)}`,
      `Total Sales: ₹${summary.totalIncome.toFixed(0)}`,
      `UPI Received: ₹${summary.upiReceived.toFixed(0)}`,
      `Credit / Khata Due: ₹${summary.creditDue.toFixed(0)}`,
      `Govt / Online Fees: ₹${summary.totalGovtFees.toFixed(0)}`,
      `Shop Revenue: ₹${summary.realShopRevenue.toFixed(0)}`,
      `Operating Expenses: ₹${summary.totalExpense.toFixed(0)}`,
      ``,
      `*Cash In Drawer: ₹${summary.cashInHand.toFixed(0)}*`,
      `*${netLabel}: ${netDisplay}*`,
      walletLines ? `\n*Wallet Balances:*\n${walletLines}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const rawDigits = String(centerProfile.phone || "").replace(/\D/g, "");
    const waPhone =
      rawDigits.length === 10
        ? `91${rawDigits}`
        : rawDigits.length === 11 && rawDigits.startsWith("0")
        ? `91${rawDigits.slice(1)}`
        : rawDigits;

    try {
      navigator.clipboard?.writeText(msg);
    } catch {}
    if (typeof window !== "undefined") {
      const target = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(target, "_blank", "noopener,noreferrer");
    }
  }

  async function handleReverseTopup(tx: AccountTransaction) {
    if (!confirm(`Reverse this ₹${tx.amount} top-up from ${tx.wallet_name || "wallet"}?`)) return;
    setReversingTxId(tx.id);
    try {
      await reversePortalTopup(tx.id, tx.wallet_name || ledgerWallet?.id || "", Number(tx.amount) || 0);
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to reverse top-up.");
    } finally {
      setReversingTxId(null);
    }
  }

  function handlePrintDaybook() {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const formattedDate = new Date(selectedDate).toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const rowsHtml = filteredDaybookTx
      .map(
        (tx, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>
          <strong>${tx.title}</strong>
          ${tx.customer_name ? `<br/><span style="font-size: 10px; color: #64748b;">Cust: ${tx.customer_name}</span>` : ""}
        </td>
        <td><span class="badge ${tx.type}">${tx.type.toUpperCase()}</span></td>
        <td>${tx.category}</td>
        <td>${tx.payment_method} ${tx.is_settled ? "" : "(DUE)"}</td>
        <td style="text-align: right; font-weight: 700; color: ${tx.type === "expense" ? "#dc2626" : "#059669"}">
          ${tx.type === "expense" ? "-" : "+"}₹${tx.amount.toFixed(2)}
        </td>
      </tr>
    `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Daybook Summary - ${selectedDate} - ${centerProfile.name}</title>
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; font-size: 12px; }
            .header { border-bottom: 2px solid #0891b2; padding-bottom: 12px; margin-bottom: 14px; display: flex; justify-content: space-between; }
            .brand h1 { margin: 0; font-size: 20px; font-weight: 900; color: #0891b2; letter-spacing: 0.5px; }
            .brand p { margin: 2px 0 0 0; font-size: 11px; color: #64748b; }
            .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
            .kpi-card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
            .kpi-label { font-size: 9px; text-transform: uppercase; font-weight: 700; color: #64748b; }
            .kpi-val { font-size: 16px; font-weight: 900; color: #0f172a; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background: #f1f5f9; padding: 7px 8px; text-align: left; font-size: 10px; text-transform: uppercase; border-bottom: 2px solid #cbd5e1; color: #475569; }
            td { padding: 7px 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
            .badge { padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; }
            .badge.income { background: #dcfce7; color: #15803d; }
            .badge.expense { background: #fee2e2; color: #b91c1c; }
            .badge.portal_topup { background: #e0f2fe; color: #0369a1; }
            .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; font-size: 10px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <h1>${centerProfile.name}</h1>
              <p>Daily Daybook & Cash Register Statement${centerProfile.phone ? ` &bull; Ph: +91 ${centerProfile.phone}` : ""}</p>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: 800; font-size: 13px;">${formattedDate}</div>
              <div style="color: #64748b; font-size: 10px; margin-top: 2px;">Generated at: ${new Date().toLocaleTimeString("en-IN")}</div>
            </div>
          </div>

          <div class="kpis">
            <div class="kpi-card">
              <div class="kpi-label">Cash In Drawer</div>
              <div class="kpi-val">₹ ${summary.cashInHand.toFixed(0)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">UPI / Bank Received</div>
              <div class="kpi-val">₹ ${summary.upiReceived.toFixed(0)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Real Shop Revenue</div>
              <div class="kpi-val" style="color: #0891b2;">₹ ${summary.realShopRevenue.toFixed(0)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Net Shop Profit</div>
              <div class="kpi-val" style="color: #059669;">₹ ${summary.netShopProfit.toFixed(0)}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 30px;">#</th>
                <th>Transaction Title / Customer</th>
                <th>Type</th>
                <th>Category</th>
                <th>Payment Mode</th>
                <th style="text-align: right;">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || `<tr><td colspan="6" style="text-align:center; padding: 20px; color: #64748b;">No transactions recorded for this date.</td></tr>`}
            </tbody>
          </table>

          <div class="footer">
            <div>${centerProfile.name} &bull; Verified Electronic Records</div>
            <div>Signature / Verified By: ___________________________</div>
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  }

  // Export CSV
  function handleExportCsv() {
    const headers = [
      "ID",
      "Date",
      "Type",
      "Category",
      "Title",
      "Amount",
      "Wallet Fee",
      "Service Charge",
      "Payment Mode",
      "Settled",
      "Customer",
      "Phone",
    ];
    const rows = filteredDaybookTx.map((tx) => [
      `"${tx.id}"`,
      `"${tx.transaction_date}"`,
      `"${tx.type}"`,
      `"${tx.category}"`,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.amount,
      tx.govt_fee || 0,
      tx.service_charge || 0,
      `"${tx.payment_method}"`,
      tx.is_settled ? "Paid" : "Credit Due",
      `"${(tx.customer_name || "").replace(/"/g, '""')}"`,
      `"${tx.customer_phone || ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `digital_den_daybook_${selectedDate}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6">
      {/* 1. Sleek Contextual Action & Date Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0c1322] p-3 shadow-lg shadow-black/20">
        {/* Date Selector - Daybook only */}
        {subTab === "daybook" ? (
          <div className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0e1625] p-1 text-xs">
          <button
            type="button"
            onClick={handlePrevDay}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            title="Previous Day"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-1.5 px-2 font-mono font-bold text-slate-200">
            <Calendar size={13} className="text-cyan-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={handleNextDay}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            title="Next Day"
          >
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            onClick={handleToday}
            className={`ml-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              selectedDate === getTodayDateString()
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Today
          </button>
        </div>
        ) : (
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            {subTab === "counter_pos" ? "Counter POS & Service Rates" : "Customer Khata & Credit Ledger"}
          </div>
        )}

        {/* View Mode Toggle Pill (Mobile Snapshot vs Detailed Desktop Tables) - Daybook only */}
        {subTab === "daybook" && (
          <div className="flex items-center gap-1 rounded-xl border border-slate-750 bg-slate-900/90 p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("snapshot")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition text-xs cursor-pointer ${
                showMobileSnapshot
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Owner Evening Mobile Snapshot"
            >
              <Smartphone size={13} />
              <span>Snapshot</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("desktop")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition text-xs cursor-pointer ${
                !showMobileSnapshot
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Full Detailed Desktop Ledger & Tables"
            >
              <Monitor size={13} />
              <span>Tables</span>
            </button>
          </div>
        )}

        {/* Primary Actions & Utilities Cluster */}
        <div className="flex flex-wrap items-center gap-2">
          {subTab === "daybook" && (
            <>
              <button
                type="button"
                onClick={() => openInvoiceModal()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition shadow-xs"
                title="Create and record an invoice for citizen service, counter POS, or custom bill"
              >
                <Receipt size={14} />
                <span>Add Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => setShowExpenseModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 transition"
              >
                <ArrowDownRight size={14} />
                <span>Add Expense</span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsAppEOD}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 transition"
                title="Share End-of-Day Closing Report on WhatsApp"
              >
                <MessageCircle size={14} />
                <span className="hidden sm:inline">EOD</span>
              </button>

              <button
                type="button"
                onClick={handlePrintDaybook}
                className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition"
                title="Print Daily Daybook Slip"
              >
                <Printer size={15} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireProFeature("CSV / Excel Daybook Export")) return;
                  handleExportCsv();
                }}
                className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition"
                title="Export CSV"
              >
                <Download size={15} />
              </button>
            </>
          )}

          {subTab === "counter_pos" && (
            <button
              type="button"
              onClick={openPricingModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/80 px-3 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400/40 hover:text-cyan-300 transition shadow-sm"
              title="Change service charges and counter rates"
            >
              <Settings size={13} />
              <span>Service Charges</span>
            </button>
          )}

          {/* Refresh from Supabase */}
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-2 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300 transition"
            title="Refresh latest balances & transactions from Supabase"
          >
            <RefreshCw size={15} className={loading ? "animate-spin text-cyan-400" : ""} />
          </button>
        </div>
      </div>

      {showMobileSnapshot ? (
        <OwnerMobileSnapshot
          summary={summary}
          wallets={wallets}
          transactions={transactions}
          selectedDate={selectedDate}
          centerCode={centerProfile.centerCode || ""}
          centerName={centerProfile.name}
          onSwitchToDesktop={() => setViewMode("desktop")}
          onOpenInvoiceModal={() => openInvoiceModal()}
          onOpenExpenseModal={() => setShowExpenseModal(true)}
        />
      ) : (
        <>
          {/* 2. Overview Dashboard: KPI Summary Row + Wallets Strip */}
      {!hideHeaderWidgets && subTab === "daybook" && (
        <div className="space-y-4">
          {/* Top: 5 Compact Financial KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="relative group cursor-pointer" onClick={openOpeningBalanceModal} title="Click to edit Opening Balance or record Cash Taken">
              <KpiCard
                label="Opening Balance"
                value={summary.openingBalance.toFixed(0)}
                icon={<Wallet size={16} />}
                color="violet"
                sublabel={openingOverrideVal !== null ? "Manual override" : "Prev closing cash"}
                trend="Edit / Take →"
                isDark={isDark}
              />
            </div>
            <KpiCard
              label="Cash In Drawer"
              value={summary.cashInHand.toFixed(0)}
              icon={<IndianRupee size={15} />}
              color="emerald"
              sublabel="Opening + Cash - Exp"
              trend={summary.cashInHand > 0 ? "Live drawer" : "No cash yet"}
              isDark={isDark}
            />
            <KpiCard
              label="UPI / Bank In"
              value={summary.upiReceived.toFixed(0)}
              icon={<CreditCard size={15} />}
              color="cyan"
              sublabel="GPay / PhonePe"
              trend={summary.upiReceived > 0 ? "+ today" : "No UPI yet"}
              isDark={isDark}
            />
            <KpiCard
              label="Shop Revenue"
              value={summary.realShopRevenue.toFixed(0)}
              icon={<Sparkles size={15} />}
              color="indigo"
              sublabel="Services + Xerox"
              trend={summary.realShopRevenue > 0 ? "+ today" : "₹0 billed"}
              isDark={isDark}
            />
            <div
              className="relative group cursor-pointer"
              onClick={() => setProfitView((v) => (v === "daily" ? "monthly" : "daily"))}
              title="Click to switch between Daily Profit and Monthly Profit"
            >
              {profitView === "daily" ? (
                <KpiCard
                  label={summary.netShopProfit >= 0 ? "Net Profit" : "Net Loss"}
                  value={
                    summary.netShopProfit < 0
                      ? `-${Math.abs(summary.netShopProfit).toFixed(0)}`
                      : summary.netShopProfit.toFixed(0)
                  }
                  icon={summary.netShopProfit >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                  color={summary.netShopProfit >= 0 ? "teal" : "red"}
                  sublabel={`After ₹${summary.totalExpense.toFixed(0)} exp`}
                  trend="Monthly ⇄"
                  isDark={isDark}
                />
              ) : (
                <KpiCard
                  label={`${monthlySummary.monthLabel} ${monthlySummary.monthProfit >= 0 ? "Profit" : "Loss"}`}
                  value={
                    monthlySummary.monthProfit < 0
                      ? `-${Math.abs(monthlySummary.monthProfit).toFixed(0)}`
                      : monthlySummary.monthProfit.toFixed(0)
                  }
                  icon={monthlySummary.monthProfit >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                  color={monthlySummary.monthProfit >= 0 ? "teal" : "red"}
                  sublabel={`Rev ₹${monthlySummary.monthRevenue.toFixed(0)} − Exp ₹${monthlySummary.monthExpense.toFixed(0)}`}
                  trend="Daily ⇄"
                  isDark={isDark}
                />
              )}
            </div>
          </div>

          {/* Bottom: Bank & Portal Accounts Horizontal Grid */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] p-4 shadow-[0_8px_24px_rgba(37,43,104,0.06)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30">
                  <Landmark size={15} />
                </div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                  Bank &amp; Portal Accounts
                </h3>
                <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-500/30 px-2.5 py-0.5 rounded-full">
                  Total: ₹ {branchWallets.reduce((s, w) => s + w.balance, 0).toLocaleString("en-IN")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowWalletForm(true)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-indigo-800 bg-white dark:bg-indigo-950/60 px-3 py-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer shadow-2xs"
              >
                <Plus size={12} />
                <span>Add Account</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {branchWallets.map((wallet, idx) => {
                const isLow = wallet.balance <= wallet.min_alert_balance;
                const tintClass = isLow
                  ? "keep-gradient bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] border-amber-200/90 dark:from-[#2b1f10] dark:to-[#1f160a] dark:border-amber-500/40"
                  : idx % 3 === 0
                  ? "keep-gradient bg-gradient-to-br from-[#eff6ff] to-[#e0f2fe] border-blue-200/80 dark:from-[#10203d] dark:to-[#0d1930] dark:border-sky-500/30"
                  : idx % 3 === 1
                  ? "keep-gradient bg-gradient-to-br from-[#f5f3ff] to-[#ede9fe] border-violet-200/80 dark:from-[#1d173d] dark:to-[#14102b] dark:border-violet-500/30"
                  : "keep-gradient bg-gradient-to-br from-[#ecfdf5] to-[#e6f7f2] border-emerald-200/80 dark:from-[#0f2926] dark:to-[#0b1f1d] dark:border-emerald-500/30";
                const topupBtnClass = isLow
                  ? "bg-amber-100 hover:bg-amber-200/80 text-amber-800 border-amber-300/80 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/30"
                  : "bg-indigo-100/80 hover:bg-indigo-200/80 text-indigo-800 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-500/30";
                return (
                  <div
                    key={wallet.id}
                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 transition hover:-translate-y-0.5 ${tintClass}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/80 dark:bg-white/10 text-indigo-700 dark:text-indigo-300 shadow-2xs">
                          <Landmark size={12} />
                        </div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate" title={wallet.name}>
                          {wallet.name}
                        </p>
                      </div>
                      {isLow ? (
                        <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-white/85 dark:bg-amber-900/40 border border-amber-300/70 dark:border-amber-700/40 px-2 py-0.5 rounded-full">
                          <AlertTriangle size={10} /> Low
                        </span>
                      ) : (
                        <span className="shrink-0 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full">
                          Available
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline justify-end">
                      <span className="font-mono text-xl font-extrabold text-slate-950 dark:text-white tabular-nums">
                        ₹ {wallet.balance.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setTargetWallet(wallet);
                            setShowTopupModal(true);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${topupBtnClass}`}
                          title="Deposit / Top Up"
                        >
                          <Plus size={11} />
                          <span>Top Up</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!requireProFeature("Wallet Ledger & Top-up History")) return;
                            setLedgerWallet(wallet);
                            setLedgerFilter("all");
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white/90 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition cursor-pointer"
                          title="View Wallet Top-up Ledger"
                        >
                          <Clock3 size={11} />
                          <span>Ledger</span>
                        </button>
                      </div>
                      <span className="text-[10px] font-mono text-slate-600 dark:text-slate-400">
                        Min: ₹{wallet.min_alert_balance}
                      </span>
                    </div>
                  </div>
                );
              })}
              {branchWallets.length === 0 && (
                <div className="col-span-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-6 flex flex-col items-center justify-center text-center">
                  <Landmark size={24} className="text-slate-400 dark:text-slate-600 mb-2" />
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">No portal or bank accounts configured yet</p>
                  <button
                    type="button"
                    onClick={() => setShowWalletForm(true)}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
                  >
                    <Plus size={12} />
                    <span>Add Account</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}



      {/* 4. Tab 1: DAYBOOK REGISTER */}
      {subTab === "daybook" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1625] p-3.5 shadow-sm">
            <div className="flex flex-1 items-center gap-2 max-w-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 px-3 py-1.5 text-xs text-slate-800 dark:text-white">
              <Search size={14} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search title, customer, ref ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Staff / Operator Filter Dropdown */}
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 px-2.5 py-1 text-xs">
                <Users size={13} className="text-cyan-600 dark:text-cyan-400" />
                <span className="text-slate-500 dark:text-slate-400 font-medium">Operator:</span>
                <select
                  value={staffFilter}
                  onChange={(e) => setStaffFilter(e.target.value)}
                  className="bg-transparent text-slate-800 dark:text-slate-200 outline-none cursor-pointer font-bold pr-1 text-xs"
                >
                  <option value="all" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    All Staff (Center-wide)
                  </option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                      {emp.name} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 rounded-full border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/60 p-1">
                {(["all", "income", "expense", "portal_topup"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFilterType(t)}
                    className={`rounded-full px-3 py-1 font-semibold capitalize transition cursor-pointer ${
                      filterType === t
                        ? "keep-gradient bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {t === "portal_topup" ? "Topup" : t}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-full border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/60 p-1">
                {(["all", "Cash", "UPI"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFilterMethod(m)}
                    className={`rounded-full px-3 py-1 font-semibold capitalize transition cursor-pointer ${
                      filterMethod === m
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transactions List */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1625] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 uppercase tracking-wider text-slate-600 dark:text-slate-400 font-bold">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Particulars / Customer</th>
                    <th className="px-4 py-3">Type & Category</th>
                    <th className="px-4 py-3">Payment Mode</th>
                    <th className="px-4 py-3 text-right">Wallet Fee</th>
                    <th className="px-4 py-3 text-right">Shop Revenue</th>
                    <th className="px-4 py-3 text-right">Total (₹)</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {filteredDaybookTx.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center">
                        <div className="mx-auto flex max-w-sm flex-col items-center gap-2.5">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400">
                            <Receipt size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                              No transactions recorded for {selectedDate}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              Use Add Invoice or Add Expense above to record your first entry.
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredDaybookTx.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {new Date(tx.created_at).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-slate-900 dark:text-white text-sm leading-snug">{tx.title}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                            {tx.employee_name && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-bold bg-slate-100 dark:bg-slate-800 text-cyan-700 dark:text-cyan-300 border border-slate-200 dark:border-slate-700">
                                👤 {tx.employee_name}
                              </span>
                            )}
                            {tx.customer_name && (
                              <span>
                                {tx.customer_name} {tx.customer_phone ? `(${tx.customer_phone})` : ""}
                              </span>
                            )}
                            {tx.reference_id && (
                              <span className="font-mono text-cyan-800 dark:text-cyan-300/90 bg-cyan-50 dark:bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-200 dark:border-cyan-800/60">
                                {tx.reference_id}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block rounded-md px-2.5 py-1 text-xs font-bold ${
                              tx.type === "income"
                                ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30"
                                : tx.type === "expense"
                                ? "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-500/30"
                                : "bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-500/30"
                            }`}
                          >
                            {tx.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {tx.payment_split &&
                          [
                            Number(tx.payment_split.cash) > 0,
                            Number(tx.payment_split.upi) > 0,
                            Number(tx.payment_split.credit) > 0,
                          ].filter(Boolean).length > 1 ? (
                            <div className="inline-flex flex-wrap items-center gap-1">
                              {Number(tx.payment_split.cash) > 0 && (
                                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                  💵 ₹{Number(tx.payment_split.cash).toFixed(0)}
                                </span>
                              )}
                              {Number(tx.payment_split.upi) > 0 && (
                                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/50">
                                  📱 ₹{Number(tx.payment_split.upi).toFixed(0)}
                                </span>
                              )}
                              {Number(tx.payment_split.credit) > 0 && (
                                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50">
                                  📒 ₹{Number(tx.payment_split.credit).toFixed(0)}
                                </span>
                              )}
                            </div>
                          ) : !tx.is_settled && (!tx.payment_split || (tx.payment_split.cash === 0 && tx.payment_split.upi === 0)) ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50">
                              📒 Khata
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                (tx.payment_split ? Number(tx.payment_split.upi) > 0 : tx.payment_method !== "Cash")
                                  ? "bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/50"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                              }`}
                            >
                              {(tx.payment_split ? Number(tx.payment_split.upi) > 0 : tx.payment_method !== "Cash")
                                ? "📱 UPI"
                                : "💵 Cash"}
                            </span>
                          )}
                          {!tx.is_settled && (
                            <span className="ml-1.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-xs font-bold border border-amber-300 dark:border-amber-500/30">
                              DUE
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right text-slate-700 dark:text-slate-300 font-mono text-xs">
                          {tx.govt_fee ? `₹${tx.govt_fee}` : "—"}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-cyan-700 dark:text-cyan-300 font-bold text-xs">
                          {tx.type === "income"
                            ? (() => {
                                const shopCharge =
                                  tx.service_charge !== undefined && tx.service_charge !== null
                                    ? Number(tx.service_charge) || 0
                                    : Math.max(0, (Number(tx.amount) || 0) - (Number(tx.govt_fee) || 0));
                                return shopCharge > 0 ? `₹${shopCharge}` : "—";
                              })()
                            : "—"}
                        </td>
                        <td
                          className={`px-4 py-3.5 text-right font-bold text-sm font-mono whitespace-nowrap ${
                            tx.type === "expense"
                              ? "text-red-600 dark:text-red-400"
                              : tx.type === "portal_topup"
                              ? "text-sky-600 dark:text-sky-300"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {tx.type === "expense" ? "-" : "+"} ₹{tx.amount}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handlePrintTxInvoice(tx)}
                              className="rounded p-1.5 text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition"
                              title="Print Invoice / Cash Receipt"
                            >
                              <Printer size={15} />
                            </button>
                            {tx.type === "income" && (
                              <button
                                type="button"
                                onClick={() => openEditInvoiceModal(tx)}
                                className="rounded p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition"
                                title="Edit Invoice"
                              >
                                <Pencil size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteTx(tx.id)}
                              className="rounded p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                              title="Delete Transaction"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. Tab 2: WALK-IN COUNTER POS */}
      {subTab === "counter_pos" && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Product Catalog */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Quick Counter Items Catalog
                </h3>
                <span className="text-xs text-slate-400">Click to add to billing cart</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    openPricingModal();
                    setPricingTab("counter");
                    setShowAddProdForm(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition shadow-sm"
                >
                  <Plus size={13} />
                  <span>Add Product</span>
                </button>
                <button
                  type="button"
                  onClick={openPricingModal}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:text-white transition"
                >
                  <Settings size={13} />
                  <span>Edit Rates & Charges</span>
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {(products.length > 0 ? products : DEFAULT_COUNTER_PRODUCTS).map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => addProductToCart(prod)}
                  className="flex flex-col justify-between rounded-xl border border-slate-700/80 bg-[#0e1625] p-3.5 text-left hover:border-cyan-400/60 hover:bg-[#121c2d] transition group shadow-sm"
                >
                  <div>
                    <span className="text-sm font-bold text-white group-hover:text-cyan-300 transition leading-snug">
                      {prod.name}
                    </span>
                    <span className="block mt-1 text-xs text-slate-400 font-medium capitalize">
                      Per {prod.unit}
                    </span>
                  </div>
                  <div className="mt-3.5 flex items-center justify-between">
                    <span className="text-lg font-black text-emerald-400 font-mono">
                      ₹{prod.rate}
                    </span>
                    <span className="rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-1 text-xs font-bold text-cyan-300 group-hover:bg-cyan-500/25 transition">
                      + Add
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Item Box */}
            <div className="rounded-xl border border-slate-800 bg-[#0e1625] p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                + Add Custom / One-off Counter Item
              </h4>
              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Item Name (e.g. Spiral Binding 120p)"
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="number"
                  placeholder="Rate per unit (₹)"
                  value={customItemRate}
                  onChange={(e) => setCustomItemRate(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={customItemQty}
                  onChange={(e) => setCustomItemQty(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>

          {/* Cart & Billing Checkout Box */}
          <div className="rounded-2xl border border-cyan-500/30 bg-[#0e1625] p-5 flex flex-col justify-between space-y-4 shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Receipt size={22} className="text-cyan-400" />
                  <h3 className="font-black text-white text-lg tracking-wide">Counter Cart</h3>
                </div>
                {posCart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPosCart([])}
                    className="text-xs text-red-400 hover:text-red-300 font-bold bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-lg transition"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Items in cart */}
              <div className="mt-3.5 space-y-3 max-h-64 overflow-y-auto pr-1">
                {posCart.length === 0 && !customItemName.trim() ? (
                  <p className="py-10 text-center text-sm font-medium text-slate-400">
                    Cart is empty. Click any item on the left to add.
                  </p>
                ) : (
                  <>
                    {posCart.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-center justify-between rounded-xl bg-slate-900/80 p-3.5 border border-slate-800 hover:border-slate-700 transition"
                      >
                        <div className="flex-1 pr-3">
                          <p className="font-bold text-white text-base leading-snug">
                            {item.product.name}
                          </p>
                          <div className="flex items-center gap-2 mt-2 text-sm text-slate-300">
                            <span className="font-bold text-slate-300">Rate: ₹</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={item.product.rate}
                              onChange={(e) => {
                                const newRate = parseFloat(e.target.value) || 0;
                                setPosCart((prev) =>
                                  prev.map((p) =>
                                    p.product.id === item.product.id
                                      ? { ...p, product: { ...p.product, rate: newRate } }
                                      : p
                                  )
                                );
                              }}
                              className="w-20 rounded-lg border-2 border-slate-600 bg-slate-950 px-2.5 py-1 text-sm font-black text-emerald-400 outline-none focus:border-cyan-400 text-center font-mono shadow-inner"
                              title="Click to edit unit rate for this sale"
                            />
                            <span className="font-bold text-slate-400">× {item.qty}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center rounded-xl border border-slate-700 bg-slate-800/90 p-1 shadow-sm">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.product.id, item.qty - 1)}
                              className="h-8 w-8 rounded-lg bg-slate-700/80 text-white font-black text-sm hover:bg-slate-600 flex items-center justify-center transition active:scale-95"
                              title="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-black text-sm text-white font-mono">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.product.id, item.qty + 1)}
                              className="h-8 w-8 rounded-lg bg-slate-700/80 text-white font-black text-sm hover:bg-slate-600 flex items-center justify-center transition active:scale-95"
                              title="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-black text-cyan-300 min-w-[55px] text-right font-mono text-base">
                            ₹{item.product.rate * item.qty}
                          </span>
                        </div>
                      </div>
                    ))}

                    {customItemName.trim() && (
                      <div className="flex items-center justify-between rounded-xl bg-slate-900/80 p-3.5 border border-slate-800">
                        <div className="flex-1 pr-3">
                          <p className="font-bold text-white text-base leading-snug">
                            {customItemName} (Custom)
                          </p>
                          <span className="text-sm font-semibold text-slate-300 mt-1 block">
                            ₹{customItemRate || 0} × {customItemQty || 1}
                          </span>
                        </div>
                        <span className="font-black text-cyan-300 min-w-[55px] text-right font-mono text-base">
                          ₹{(parseFloat(customItemRate) || 0) * (parseInt(customItemQty, 10) || 1)}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handleSaveCounterSale} className="space-y-3.5 pt-3.5 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-sm uppercase font-extrabold text-slate-300 tracking-wider">Total Bill</span>
                <span className="text-4xl font-black text-white font-mono">₹{posCartTotal}</span>
              </div>

              {/* Payment Mode Selector */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPosMethod("Cash")}
                  className={`rounded-xl border py-3 text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                    posMethod === "Cash"
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-md shadow-emerald-500/10"
                      : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="text-base">💵</span> Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPosMethod("UPI")}
                  className={`rounded-xl border py-3 text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                    posMethod === "UPI"
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-md shadow-cyan-500/10"
                      : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="text-base">📱</span> UPI / GPay
                </button>
              </div>

              {/* Customer Name & Phone */}
              <div className="space-y-2">
                <div>
                  <input
                    type="text"
                    placeholder={posIsCredit ? "Customer Full Name * (Required for Khata)" : "Customer Name (optional)"}
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    className={`w-full rounded-xl border bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400 font-medium ${
                      posIsCredit && (!posCustomerName.trim() || posCustomerName.trim().toLowerCase() === "walk-in customer")
                        ? "border-amber-500/70"
                        : "border-slate-700"
                    }`}
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    placeholder={posIsCredit ? "10-Digit Mobile Number * (WhatsApp Required)" : "Customer Phone (for WhatsApp slip)"}
                    value={posCustomerPhone}
                    onChange={(e) => setPosCustomerPhone(e.target.value)}
                    className={`w-full rounded-xl border bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400 font-medium ${
                      posIsCredit && (!posCustomerPhone.trim() || posCustomerPhone.trim().replace(/\D/g, "").length < 10)
                        ? "border-amber-500/70"
                        : "border-slate-700"
                    }`}
                  />
                </div>
              </div>

              {/* Due / Khata Toggle */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={posIsCredit}
                    onChange={(e) => setPosIsCredit(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                  />
                  <span className={posIsCredit ? "font-bold text-amber-300" : "font-medium"}>
                    Mark as Credit / Udhar (Pay Later)
                  </span>
                </label>

                {posIsCredit && (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/30 p-2.5 text-xs text-amber-300">
                    <MessageCircle size={14} className="shrink-0 text-emerald-400" />
                    <span>Customer Name & 10-digit mobile number are required to track pending debt and send WhatsApp payment reminders.</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={savingPos || posCartTotal <= 0}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 py-3.5 text-base font-extrabold text-slate-950 hover:brightness-110 disabled:opacity-50 transition shadow-lg shadow-cyan-500/20"
              >
                {savingPos ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={18} />
                )}
                <span>Record Counter Sale (₹{posCartTotal})</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Tab 3: CUSTOMER KHATA (CREDIT / UDHAR) */}
      {subTab === "khata" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Customer Due Ledger (Khata / Udhar)
              </h3>
              <p className="text-xs text-slate-400">
                Track and collect unpaid customer bills with 1-click WhatsApp reminders
              </p>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              Total Outstanding: ₹{khataList.reduce((s, k) => s + k.amount, 0)}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0e1625]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-slate-900/60 uppercase tracking-wider text-slate-400 font-bold">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Customer Name</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Service / Particulars</th>
                    <th className="px-4 py-3 text-right">Due Amount (₹)</th>
                    <th className="px-4 py-3 text-center">Settlement</th>
                    <th className="px-4 py-3 text-center">WhatsApp Reminder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {khataList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                        🎉 Great news! There are zero pending customer dues right now.
                      </td>
                    </tr>
                  ) : (
                    khataList.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-800/40 transition">
                        <td className="px-4 py-3.5 font-mono text-slate-300 text-xs whitespace-nowrap">
                          {tx.transaction_date}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-white text-sm">
                          {tx.customer_name || "Walk-in Customer"}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-300 text-xs">
                          {tx.customer_phone || "—"}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          <p className="font-semibold text-white text-sm">{tx.title}</p>
                          {tx.description && (
                            <p className="text-xs text-slate-400 mt-0.5">{tx.description}</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-black text-amber-300 text-base font-mono">
                          {(() => {
                            const due = tx.payment_split
                              ? Math.max(0, Number(tx.payment_split.credit) || 0)
                              : Number(tx.amount) || 0;
                            const paid = Math.max(0, Number(tx.amount) - due);
                            return (
                              <div>
                                <div>₹{due.toFixed(0)}</div>
                                {paid > 0 && (
                                  <div className="text-[10px] font-medium text-emerald-400">
                                    Paid ₹{paid.toFixed(0)} of ₹{tx.amount}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={settlingId === tx.id}
                              onClick={() => openPartialPayModal(tx)}
                              className="rounded-lg bg-indigo-500/15 border border-indigo-400/40 px-2.5 py-1.5 text-xs font-bold text-indigo-300 hover:bg-indigo-500/25 transition cursor-pointer"
                            >
                              Partial
                            </button>
                            <button
                              type="button"
                              disabled={settlingId === tx.id}
                              onClick={() => handleSettleCredit(tx.id, "Cash")}
                              className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition"
                            >
                              💵 Cash
                            </button>
                            <button
                              type="button"
                              disabled={settlingId === tx.id}
                              onClick={() => handleSettleCredit(tx.id, "UPI")}
                              className="rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition"
                            >
                              📱 UPI
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          {tx.customer_phone ? (
                            <a
                              href={`https://wa.me/${
                                tx.customer_phone.replace(/\D/g, "").length === 10
                                  ? `91${tx.customer_phone.replace(/\D/g, "")}`
                                  : tx.customer_phone.replace(/\D/g, "")
                              }?text=${encodeURIComponent(
                                `Namaste ${tx.customer_name || "Customer"} 🙏\nThis is a gentle payment reminder from ${centerProfile.name} regarding your pending balance of ₹${tx.amount} for "${tx.title}".\n${centerProfile.phone ? `You can pay via UPI to ${centerProfile.phone}.\n` : ""}Thank you!`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                            >
                              <MessageCircle size={14} />
                              <span>Remind</span>
                            </a>
                          ) : (
                            <span className="text-xs text-slate-500">No Phone</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {/* MODAL 0: ADD INVOICE & RECORD TRANSACTION */}
      {showInvoiceModal && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto bg-black/85 p-2 sm:p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowInvoiceModal(false);
          }}
        >
          <div className="w-full max-w-4xl lg:max-w-5xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0c1424] shadow-2xl flex flex-col max-h-[94vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#141f33] px-5 sm:px-6 py-3.5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-indigo-200 dark:border-cyan-500/30 bg-indigo-50 dark:bg-cyan-500/15 p-2 text-indigo-600 dark:text-cyan-300">
                  <Receipt size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    {editingTxId ? "Edit Saved Invoice" : "Add Invoice & Record Transaction"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {editingTxId
                      ? "Update service details, amount, customer info, or payment mode"
                      : "Create invoice, collect payment & record income to Daybook"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

              {/* Single Unified Service & Charge Entry */}

            {/* Form wrapping 2-column layout */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveInvoice(adminInvAutoPrint);
              }}
              className="flex-1 flex flex-col min-h-0 overflow-hidden"
            >
              {/* Scrollable Form Body with 2-Column Grid */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  
                  {/* LEFT COLUMN: Service & Customer Particulars (7 Cols) */}
                  <div className="lg:col-span-7 space-y-4">
                    
                    {/* SINGLE UNIFIED SERVICE & CHARGE FORM */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#10192a] p-4 space-y-3.5 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                          Service & Charge Details
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setInvExtraItems((prev) => [
                              ...prev,
                              {
                                id: `extra-${Date.now()}-${prev.length}`,
                                name: "",
                                govtFee: "0",
                                serviceCharge: "",
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-300 dark:border-cyan-500/40 bg-indigo-50 dark:bg-cyan-500/10 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-cyan-300 hover:bg-indigo-100 dark:hover:bg-cyan-500/20 transition"
                        >
                          <Plus size={12} />
                          <span>Add Item</span>
                        </button>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                          Service Name *
                        </label>
                        <input
                          type="text"
                          required
                          list="denbooks-service-suggestions"
                          placeholder="Type service name (e.g. PAN Card, Photocopy, Income Certificate)"
                          value={invServiceName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInvServiceName(val);
                            const matched = serviceCharges.find(
                              (sc) => sc.serviceName.toLowerCase() === val.trim().toLowerCase()
                            );
                            if (matched) {
                              setInvServiceId(matched.id);
                              setInvServiceCategory(matched.category || "Govt Portals");
                              setInvServiceCharge(String(matched.defaultCharge));
                            } else {
                              setInvServiceId("custom");
                            }
                          }}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                        />
                        <datalist id="denbooks-service-suggestions">
                          {serviceCharges.map((sc) => (
                            <option key={sc.id} value={sc.serviceName}>
                              {sc.category} — ₹{sc.defaultCharge}
                            </option>
                          ))}
                        </datalist>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-2.5">
                          <label className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400 block mb-1">
                            Official / Wallet Fee (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="0"
                            value={invGovtFee}
                            onChange={(e) => {
                              const val = e.target.value;
                              setInvGovtFee(val);
                              const num = parseFloat(val) || 0;
                              if (num > 0 && !invWalletId) {
                                const bankW = findBankWallet(wallets);
                                if (bankW) setInvWalletId(bankW.id);
                              } else if (num <= 0) {
                                setInvWalletId("");
                              }
                            }}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                          />
                          <span className="text-[10px] text-slate-500 mt-1 block">Optional portal fee</span>
                        </div>

                        <div className="rounded-xl border border-indigo-200 dark:border-cyan-500/30 bg-indigo-50/70 dark:bg-cyan-950/15 p-2.5">
                          <label className="text-[10px] font-semibold uppercase text-indigo-700 dark:text-cyan-300 block mb-1">
                            Service Charge (₹) *
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            required
                            placeholder="100"
                            value={invServiceCharge}
                            onChange={(e) => setInvServiceCharge(e.target.value)}
                            className="w-full rounded-lg border border-indigo-300 dark:border-cyan-500/40 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono font-bold text-indigo-700 dark:text-cyan-300 outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                          />
                          <span className="text-[10px] text-indigo-600/80 dark:text-cyan-400/70 mt-1 block">Applied shop charge</span>
                        </div>

                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-2.5">
                          <label className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400 block mb-1">
                            Deduct Bank / Portal
                          </label>
                          <select
                            value={invWalletId}
                            onChange={(e) => setInvWalletId(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                          >
                            <option value="">None / External Cash</option>
                            {branchWallets.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} (₹{w.balance})
                              </option>
                            ))}
                          </select>
                          <span className="text-[10px] text-slate-500 mt-1 block">Portal fee source</span>
                        </div>
                      </div>

                      {/* Additional Line Items (+ Add Item) */}
                      {invExtraItems.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
                          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            Additional Items ({invExtraItems.length})
                          </div>
                          {invExtraItems.map((item, idx) => (
                            <div
                              key={item.id}
                              className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-2"
                            >
                              <div className="sm:col-span-6">
                                <input
                                  type="text"
                                  required
                                  list="denbooks-service-suggestions"
                                  placeholder={`Item #${idx + 2} service name`}
                                  value={item.name}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const matched = serviceCharges.find(
                                      (sc) => sc.serviceName.toLowerCase() === val.trim().toLowerCase()
                                    );
                                    setInvExtraItems((prev) =>
                                      prev.map((row) =>
                                        row.id === item.id
                                          ? {
                                              ...row,
                                              name: val,
                                              serviceCharge: matched
                                                ? String(matched.defaultCharge)
                                                : row.serviceCharge,
                                            }
                                          : row
                                      )
                                    );
                                  }}
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  placeholder="Govt ₹"
                                  value={item.govtFee}
                                  onChange={(e) =>
                                    setInvExtraItems((prev) =>
                                      prev.map((row) =>
                                        row.id === item.id ? { ...row, govtFee: e.target.value } : row
                                      )
                                    )
                                  }
                                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  required
                                  placeholder="Charge ₹ *"
                                  value={item.serviceCharge}
                                  onChange={(e) =>
                                    setInvExtraItems((prev) =>
                                      prev.map((row) =>
                                        row.id === item.id
                                          ? { ...row, serviceCharge: e.target.value }
                                          : row
                                      )
                                    )
                                  }
                                  className="w-full rounded-lg border border-indigo-300 dark:border-cyan-500/40 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-xs font-mono font-bold text-indigo-700 dark:text-cyan-300 outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                                />
                              </div>
                              <div className="sm:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setInvExtraItems((prev) => prev.filter((row) => row.id !== item.id))
                                  }
                                  className="rounded-lg p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition"
                                  title="Remove item"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div>
                        <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                          Notes / Remarks (optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Application No., copies, or remarks"
                          value={invServiceNotes}
                          onChange={(e) => setInvServiceNotes(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    {/* CUSTOMER INFORMATION CARD */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#10192a] p-4 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          Customer Information
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInvCustomerName("Walk-in Customer")}
                            className="text-[10px] font-semibold text-indigo-600 dark:text-cyan-400 hover:underline"
                          >
                            Set Walk-in
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                            Customer Name{" "}
                            {isCreditActive ? (
                              <span className="text-amber-600 dark:text-amber-400 font-bold">*</span>
                            ) : (
                              <span className="text-slate-500">(Optional)</span>
                            )}
                          </label>
                          <input
                            type="text"
                            placeholder={isCreditActive ? "Full Name *" : "Walk-in Customer"}
                            value={invCustomerName}
                            onChange={(e) => setInvCustomerName(e.target.value)}
                            className={`w-full rounded-xl border bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400 ${
                              isCreditActive && (!invCustomerName.trim() || invCustomerName.trim().toLowerCase() === "walk-in customer")
                                ? "border-amber-500/70"
                                : "border-slate-300 dark:border-slate-700"
                            }`}
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                            Mobile Number{" "}
                            {isCreditActive ? (
                              <span className="text-amber-600 dark:text-amber-400 font-bold">*</span>
                            ) : (
                              <span className="text-slate-500">(Optional)</span>
                            )}
                          </label>
                          <input
                            type="tel"
                            placeholder={isCreditActive ? "10-digit mobile *" : "10-digit mobile"}
                            value={invCustomerPhone}
                            onChange={(e) => setInvCustomerPhone(e.target.value)}
                            className={`w-full rounded-xl border bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400 ${
                              isCreditActive && (!invCustomerPhone.trim() || invCustomerPhone.trim().replace(/\D/g, "").length < 10)
                                ? "border-amber-500/70"
                                : "border-slate-300 dark:border-slate-700"
                            }`}
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                            Invoice # / Ref ID
                          </label>
                          <input
                            type="text"
                            value={invRefId}
                            onChange={(e) => setInvRefId(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono text-indigo-700 dark:text-cyan-300 outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      {isCreditActive && (
                        <div className="flex items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 p-2 text-xs text-amber-800 dark:text-amber-300">
                          <MessageCircle size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>Name & 10-digit mobile required for Khata credit ledger & WhatsApp reminders.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Checkout & Payment Settlement Terminal (5 Cols) */}
                  <div className="lg:col-span-5 space-y-4">
                    
                    {/* Big Total Payable Banner */}
                    <div className="rounded-2xl border border-indigo-200 dark:border-cyan-500/30 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-cyan-950/40 dark:via-slate-900 dark:to-teal-950/40 p-4 shadow-sm dark:shadow-lg">
                      <div className="flex items-center justify-between pb-1">
                        <span className="text-xs uppercase font-bold text-indigo-700 dark:text-cyan-300 tracking-wider">
                          Total Payable
                        </span>
                        <span className="font-mono text-2xl font-black text-emerald-700 dark:text-emerald-300">
                          ₹ {invTotalAmount.toFixed(2)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                        <span>
                          Govt Fee:{" "}
                          <strong className="text-slate-800 dark:text-slate-300">
                            ₹{(parseFloat(invGovtFee) || 0) + invExtraItems.reduce((s, it) => s + (parseFloat(it.govtFee) || 0), 0)}
                          </strong>
                        </span>
                        <span>
                          Shop Fee:{" "}
                          <strong className="text-indigo-700 dark:text-cyan-300">
                            ₹{(parseFloat(invServiceCharge) || 0) + invExtraItems.reduce((s, it) => s + (parseFloat(it.serviceCharge) || 0), 0)}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* 1-Click Quick Settle Payment Selector */}
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#10192a] p-4 space-y-3.5 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Zap size={14} className="text-indigo-600 dark:text-cyan-400 fill-indigo-600 dark:fill-cyan-400" />
                          <span>1-Click Payment Settle</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Quick mode</span>
                      </div>

                      {/* 3 Main 1-Click Cards */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={handleSetAllCash}
                          className={`rounded-xl p-2.5 text-center border transition flex flex-col items-center justify-center gap-1 ${
                            allocatedCash === invTotalAmount && allocatedUpi === 0 && allocatedCredit === 0 && invTotalAmount > 0
                              ? "border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 shadow-md ring-1 ring-emerald-500 dark:ring-emerald-400"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span className="text-base">💵</span>
                          <span className="text-xs font-bold">Cash</span>
                          <span className="text-[9px] text-slate-500 dark:text-slate-400">Cash Drawer</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSetAllUpi}
                          className={`rounded-xl p-2.5 text-center border transition flex flex-col items-center justify-center gap-1 ${
                            allocatedUpi === invTotalAmount && allocatedCash === 0 && allocatedCredit === 0 && invTotalAmount > 0
                              ? "border-cyan-500 dark:border-cyan-400 bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 shadow-md ring-1 ring-cyan-500 dark:ring-cyan-400"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span className="text-base">📱</span>
                          <span className="text-xs font-bold">UPI / QR</span>
                          <span className="text-[9px] text-slate-500 dark:text-slate-400">Online Bank</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSetAllCredit}
                          className={`rounded-xl p-2.5 text-center border transition flex flex-col items-center justify-center gap-1 ${
                            allocatedCredit === invTotalAmount && allocatedCash === 0 && allocatedUpi === 0 && invTotalAmount > 0
                              ? "border-amber-500 dark:border-amber-400 bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 shadow-md ring-1 ring-amber-500 dark:ring-amber-400"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span className="text-base">⏳</span>
                          <span className="text-xs font-bold">Khata</span>
                          <span className="text-[9px] text-slate-500 dark:text-slate-400">Due Credit</span>
                        </button>
                      </div>

                      {/* Multi-Pay / Split Allocation Inputs */}
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Custom Split Allocation:</span>
                          <span className="text-slate-500 text-[10px]">Type to split across modes</span>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block mb-0.5">Cash (₹)</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="0"
                              value={invCashAmount}
                              onChange={(e) => setInvCashAmount(e.target.value)}
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] text-indigo-600 dark:text-cyan-400/80 block mb-0.5">UPI / QR (₹)</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="0"
                              value={invUpiAmount}
                              onChange={(e) => setInvUpiAmount(e.target.value)}
                              className="w-full rounded-lg border border-indigo-300 dark:border-cyan-500/40 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono font-bold text-indigo-700 dark:text-cyan-300 outline-none focus:border-indigo-500 dark:focus:border-cyan-400"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] text-amber-700 dark:text-amber-400/80 block mb-0.5">Khata (₹)</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="0"
                              value={invCreditAmount}
                              onChange={(e) => setInvCreditAmount(e.target.value)}
                              className="w-full rounded-lg border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 outline-none focus:border-amber-500 dark:focus:border-amber-400"
                            />
                          </div>
                        </div>

                        {/* Balance Check Indicator */}
                        {Math.abs(allocationRemaining) < 0.01 ? (
                          <div className="rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400" />
                              <span>Paid: <strong>₹{totalAllocated.toFixed(2)}</strong></span>
                            </div>
                            <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">100% Balanced</span>
                          </div>
                        ) : allocationRemaining > 0.01 ? (
                          <div className="rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
                            <span>⚠️ <strong>₹{allocationRemaining.toFixed(2)}</strong> remaining</span>
                            <button
                              type="button"
                              onClick={() => {
                                const rem = Math.max(0, allocationRemaining);
                                setInvCashAmount(String(allocatedCash + rem));
                              }}
                              className="rounded bg-amber-200 dark:bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold hover:bg-amber-300 dark:hover:bg-amber-500/30 transition text-amber-900 dark:text-amber-200"
                            >
                              + Add to Cash
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 px-3 py-1.5 text-xs text-red-800 dark:text-red-300 flex items-center justify-between">
                            <span>⚠️ Over-allocated by <strong>₹{(-allocationRemaining).toFixed(2)}</strong></span>
                            <span className="font-mono text-[10px] font-bold">Exceeds Total</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Auto-print & Primary Action inside Checkout column */}
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#10192a] p-4 space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-300 font-medium select-none">
                        <input
                          type="checkbox"
                          checked={adminInvAutoPrint}
                          onChange={(e) => setAdminInvAutoPrint(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-indigo-600 dark:text-cyan-400 focus:ring-indigo-500 dark:focus:ring-cyan-400 cursor-pointer"
                        />
                        <Printer size={15} className="text-indigo-600 dark:text-cyan-400" />
                        <span>Auto-print thermal receipt slip (58mm/80mm)</span>
                      </label>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowInvoiceModal(false)}
                          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-transparent px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingInvoice}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 py-3 px-4 text-xs font-black text-slate-950 hover:brightness-110 active:scale-95 transition shadow-lg shadow-cyan-400/25"
                        >
                          {savingInvoice ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={15} />}
                          <span>
                            {editingTxId
                              ? `Update Invoice (₹${invTotalAmount.toFixed(0)})`
                              : `Save & Record Invoice (₹${invTotalAmount.toFixed(0)})`}
                          </span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT OPENING BALANCE / RECORD CASH TAKEN */}
      {showOpeningModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 dark:bg-black/80 p-2 sm:p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowOpeningModal(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  Opening Balance & Cash Taken
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {selectedDate} • Current Opening: ₹{summary.openingBalance.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOpeningModal(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800 p-1 border border-slate-200 dark:border-zinc-700/60">
                <button
                  type="button"
                  onClick={() => setOpeningModalTab("withdraw")}
                  className={`py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    openingModalTab === "withdraw"
                      ? "bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 shadow-xs"
                      : "text-slate-500 dark:text-zinc-400"
                  }`}
                >
                  Record Cash Taken
                </button>
                <button
                  type="button"
                  onClick={() => setOpeningModalTab("edit")}
                  className={`py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    openingModalTab === "edit"
                      ? "bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 shadow-xs"
                      : "text-slate-500 dark:text-zinc-400"
                  }`}
                >
                  Edit Opening Balance
                </button>
              </div>

              {openingModalTab === "withdraw" ? (
                <form onSubmit={handleRecordCashTaken} className="space-y-3">
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: "withdraw", label: "Owner Take", note: "Owner Cash Taken" },
                      { id: "debt", label: "Debt Repay", note: "Debt Repayment" },
                      { id: "expense", label: "Expense", note: "Shop Cash Expense" },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setCashTakenKind(opt.id);
                          setCashTakenNote(opt.note);
                        }}
                        className={`rounded-lg border py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                          cashTakenKind === opt.id
                            ? "border-slate-900 dark:border-zinc-100 bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                            : "border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      Cash Taken Amount (₹) *
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      required
                      placeholder="e.g. 500"
                      value={cashTakenAmount}
                      onChange={(e) => setCashTakenAmount(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm font-mono font-semibold text-slate-900 dark:text-zinc-100 outline-none focus:border-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      Reason / Note
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Owner Cash Taken, Debt Repayment"
                      value={cashTakenNote}
                      onChange={(e) => setCashTakenNote(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-slate-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {cashTakenKind === "expense"
                      ? "Recorded as a shop Cash expense. Reduces both Cash In Drawer and Net Profit."
                      : "Non-expense cash out: deducts from Cash In Drawer without reducing Net Profit. Type \"Deposit\" in Reason to automatically add this amount to your Bank wallet."}
                  </p>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowOpeningModal(false)}
                      className="rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingOpeningAction}
                      className="rounded-lg bg-slate-900 dark:bg-zinc-100 px-4 py-2 text-xs font-semibold text-white dark:text-zinc-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer disabled:opacity-50"
                    >
                      {savingOpeningAction ? "Saving..." : "Save Cash Taken"}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSaveOpeningOverride} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      Manual Opening Balance (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={openingOverrideInput}
                      onChange={(e) => setOpeningOverrideInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm font-mono font-semibold text-slate-900 dark:text-zinc-100 outline-none focus:border-slate-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Overrides today&apos;s starting cash balance in the drawer. Click Reset to Auto to restore automatic carry-forward.
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {openingOverrideVal !== null ? (
                      <button
                        type="button"
                        onClick={handleResetOpeningOverride}
                        className="rounded-lg border border-amber-300 dark:border-amber-500/40 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/10 cursor-pointer"
                      >
                        Reset to Auto
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowOpeningModal(false)}
                        className="rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-slate-900 dark:bg-zinc-100 px-4 py-2 text-xs font-semibold text-white dark:text-zinc-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
                      >
                        Save Balance
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD EXPENSE */}
      {showExpenseModal && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-black/80 p-2 sm:p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowExpenseModal(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-[#121c2d] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#162236] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-red-500/30 bg-red-500/15 p-2 text-red-300">
                  <ArrowDownRight size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Record Shop Expense</h3>
                  <p className="text-xs text-slate-400">Deducts from daily shop accounts</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExpenseModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Expense Category
                </label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as AccountCategory)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                >
                  <option value="Paper & Stationery">Paper & Stationery (A4, envelopes)</option>
                  <option value="Ink & Toner">Ink & Toner Refills / Cartridges</option>
                  <option value="Refreshments & Tea">Tea, Refreshments & Snacks</option>
                  <option value="Shop Electricity">Electricity & Power Bill</option>
                  <option value="Internet & WiFi">Internet Broadband Recharge</option>
                  <option value="Shop Rent">Monthly Shop Rent</option>
                  <option value="Hardware & Maintenance">Machine Repair & Maintenance</option>
                  <option value="Staff & Wages">Staff Wages / Helper</option>
                  <option value="Other Expense">Other Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Expense Item / Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2 Reams A4 Paper JK Copier"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Amount (₹)
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-bold text-red-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 450"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-8 pr-3 text-sm font-bold text-white outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Paid From
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setExpMethod("Cash")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      expMethod === "Cash"
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    💵 Cash (Shop Drawer)
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpMethod("UPI")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      expMethod === "UPI"
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    📱 UPI / Bank
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Notes / Receipt Details (optional)
                </label>
                <input
                  type="text"
                  placeholder="Purchased from Town Book Depot"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-slate-500"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={savingExp}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-xs font-bold text-white hover:bg-red-600 transition"
                >
                  {savingExp ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  <span>Save Expense</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PORTAL WALLET TOP-UP */}
      {showTopupModal && targetWallet && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-black/80 p-2 sm:p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowTopupModal(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-[#121c2d] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#162236] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/15 p-2 text-cyan-300">
                  <Landmark size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Top-up Bank / Portal Account</h3>
                  <p className="text-xs text-slate-400 font-mono">{targetWallet.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTopupModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTopup} className="p-6 space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 flex justify-between items-center">
                <span className="text-xs text-slate-400">Current Account Balance:</span>
                <span className="text-lg font-black text-white font-mono">
                  ₹{targetWallet.balance}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Top-up Amount (₹)
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-bold text-cyan-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-8 pr-3 text-sm font-bold text-white outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[1000, 2000, 3000, 5000, 10000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopupAmount(String(amt))}
                      className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-300 hover:border-cyan-500/40"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Funding Source
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTopupSource("own")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      topupSource === "own"
                        ? "border-sky-400 bg-sky-500/20 text-sky-300"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    👤 Own Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopupSource("counter")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      topupSource === "counter"
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    🏪 Counter Cash
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Transfer Mode
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTopupMethod("UPI")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      topupMethod === "UPI"
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    📱 UPI / Netbanking
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopupMethod("Cash")}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      topupMethod === "Cash"
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                        : "border-slate-700 bg-slate-900 text-slate-400"
                    }`}
                  >
                    💵 Cash Deposit
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                {topupSource === "counter"
                  ? "ℹ Counter Cash selected: this amount will be deducted from Cash In Drawer and added to the wallet balance (without counting as an expense)."
                  : "ℹ Own Cash selected: this will increment the wallet balance without changing your Counter Cash In Drawer."}
              </p>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={savingTopup}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
                >
                  {savingTopup ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  <span>Confirm Top-up (₹{topupAmount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTopupModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CHANGE SERVICE CHARGES & PRICE LIST */}
      {showPricingModal && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center overflow-y-auto bg-black/85 p-2 sm:p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowPricingModal(false);
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-[#121c2d] shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#162236] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/15 p-2 text-cyan-300">
                  <Settings size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Service Charges & Rate Settings</h3>
                  <p className="text-xs text-slate-400">
                    Configure your centre's service charges & walk-in counter rates
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPricingModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tabs & Sub-actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0e1625] px-6 py-2.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPricingTab("counter");
                    setShowAddServiceForm(false);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    pricingTab === "counter"
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  🖨️ Counter POS Rates ({editingProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPricingTab("services");
                    setShowAddProdForm(false);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    pricingTab === "services"
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  🏛️ Citizen & Portal Fees ({editingCharges.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (pricingTab === "counter") {
                      setShowAddProdForm((v) => !v);
                    } else {
                      setShowAddServiceForm((v) => !v);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/30 transition shadow-sm"
                >
                  <Plus size={13} />
                  <span>
                    {pricingTab === "counter"
                      ? (showAddProdForm ? "Hide Form" : "Add Product")
                      : (showAddServiceForm ? "Hide Form" : "Add Service")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleResetDefaultPrices}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-amber-300 transition px-2 py-1"
                  title="Reset to recommended standard rates"
                >
                  <RotateCcw size={12} />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>

            {/* Success toast if saved */}
            {savedSuccessMsg && (
              <div className="mx-6 mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 p-2.5 text-xs font-semibold text-emerald-300">
                <Check size={14} />
                <span>{savedSuccessMsg}</span>
              </div>
            )}

            {/* Form list scrollable */}
            <form onSubmit={handleSaveAllPrices} className="flex-1 overflow-y-auto p-6 space-y-4">
              {pricingTab === "counter" && (
                <div className="space-y-3.5">
                  {/* Inline Add Product Form */}
                  {showAddProdForm && (
                    <div className="rounded-xl border border-cyan-500/40 bg-gradient-to-br from-[#0b1526] to-[#0e1c33] p-4 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                        <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                          <Plus size={14} />
                          <span>Add New Counter Product / Rate Option</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowAddProdForm(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-4">
                        <div className="sm:col-span-2">
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                            Product / Service Name *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Photo Print A4, Lamination A3"
                            value={newProdName}
                            onChange={(e) => setNewProdName(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                            Category
                          </label>
                          <select
                            value={newProdCategory}
                            onChange={(e) => setNewProdCategory(e.target.value as any)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                          >
                            <option value="print">Print & Xerox</option>
                            <option value="photo">Photo Studio</option>
                            <option value="card">Smart Card / PVC</option>
                            <option value="service">Counter Service</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                            Unit
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. page, sheet, doc, card"
                            value={newProdUnit}
                            onChange={(e) => setNewProdUnit(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold text-slate-300">Rate (₹):</label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="₹ Rate"
                            value={newProdRate}
                            onChange={(e) => setNewProdRate(e.target.value)}
                            className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-emerald-300 outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddProdForm(false)}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddProductOption}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
                          >
                            <Plus size={13} />
                            <span>Add Product</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 uppercase font-semibold border-b border-slate-800/80 pb-1.5">
                    <div className="flex items-center gap-2">
                      <span>Service / Product Item ({editingProducts.length})</span>
                      {!showAddProdForm && (
                        <button
                          type="button"
                          onClick={() => setShowAddProdForm(true)}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30 transition"
                        >
                          <Plus size={11} />
                          <span>Add Option</span>
                        </button>
                      )}
                    </div>
                    <span>Rate (₹)</span>
                  </div>

                  <div className="grid gap-2.5">
                    {editingProducts.map((prod, idx) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0e1625] px-4 py-2.5 hover:border-slate-700 transition group"
                      >
                        <div className="flex-1 pr-3">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-white">{prod.name}</p>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-slate-400 capitalize">
                              {prod.category}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">Unit: {prod.unit}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-slate-400">₹</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              required
                              value={prod.rate}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                setEditingProducts((prev) =>
                                  prev.map((p, i) => (i === idx ? { ...p, rate: val } : p))
                                );
                              }}
                              className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-bold text-emerald-300 text-right outline-none focus:border-cyan-400"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 transition"
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {pricingTab === "services" && (
                <div className="space-y-3.5">
                  {/* Inline Add Service Form */}
                  {showAddServiceForm && (
                    <div className="rounded-xl border border-cyan-500/40 bg-gradient-to-br from-[#0b1526] to-[#0e1c33] p-4 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                        <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                          <Plus size={14} />
                          <span>Add New Citizen / Portal Service Option</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowAddServiceForm(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                            Service Name *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Birth Certificate, Ration Card Surrender"
                            value={newServiceName}
                            onChange={(e) => setNewServiceName(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                            Category
                          </label>
                          <select
                            value={newServiceCategory}
                            onChange={(e) => setNewServiceCategory(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
                          >
                            <option value="Govt Portals">Govt Portals</option>
                            <option value="e-District">e-District</option>
                            <option value="Utility Bills">Utility Bills</option>
                            <option value="Transport RTO">Transport RTO</option>
                            <option value="Election Commission">Election Commission</option>
                            <option value="Exam Portals">Exam Portals</option>
                            <option value="Banking / Other">Banking / Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold text-slate-300">Default Service Charge (₹):</label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="₹ Charge"
                            value={newServiceCharge}
                            onChange={(e) => setNewServiceCharge(e.target.value)}
                            className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-cyan-300 outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddServiceForm(false)}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddServiceOption}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
                          >
                            <Plus size={13} />
                            <span>Add Service</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 uppercase font-semibold border-b border-slate-800/80 pb-1.5">
                    <div className="flex items-center gap-2">
                      <span>Citizen Portal / Certificate Service ({editingCharges.length})</span>
                      {!showAddServiceForm && (
                        <button
                          type="button"
                          onClick={() => setShowAddServiceForm(true)}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30 transition"
                        >
                          <Plus size={11} />
                          <span>Add Option</span>
                        </button>
                      )}
                    </div>
                    <span>Service Charge (₹)</span>
                  </div>

                  <div className="grid gap-2.5">
                    {editingCharges.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0e1625] px-4 py-2.5 hover:border-slate-700 transition group"
                      >
                        <div className="flex-1 pr-3">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-white">{item.serviceName}</p>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-cyan-300">
                              {item.category}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">Standard Citizen Service</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-slate-400">₹</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              required
                              value={item.defaultCharge}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                setEditingCharges((prev) =>
                                  prev.map((c, i) =>
                                    i === idx ? { ...c, defaultCharge: val } : c
                                  )
                                );
                              }}
                              className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-bold text-cyan-300 text-right outline-none focus:border-cyan-400"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteCharge(item.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 transition"
                            title="Delete Service"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex gap-2">
                <button
                  type="submit"
                  disabled={savingPrices}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 transition shadow-md shadow-cyan-500/20"
                >
                  {savingPrices ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  <span>Save All Rates & Service Charges</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPricingModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WALLET LEDGER MODAL */}
      {ledgerWallet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-2 sm:p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setLedgerWallet(null);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {ledgerWallet.name} — Wallet Ledger
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Live Balance: <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">₹{ledgerWallet.balance.toLocaleString("en-IN")}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLedgerWallet(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex gap-1.5">
                {(["all", "counter", "own"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setLedgerFilter(f)}
                    className={`rounded-lg border px-3 py-1 text-[11px] font-bold transition ${
                      ledgerFilter === f
                        ? "border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                        : "border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400"
                    }`}
                  >
                    {f === "all" ? "All Top-ups" : f === "counter" ? "🏪 Counter Cash" : "👤 Own Cash"}
                  </button>
                ))}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-200 dark:divide-zinc-800 rounded-xl border border-slate-200 dark:border-zinc-800">
                {transactions
                  .filter((tx) => {
                    if (tx.type !== "portal_topup" || isOpeningOverrideTx(tx)) return false;
                    const matchName =
                      (tx.wallet_name || "").toLowerCase() === ledgerWallet.name.toLowerCase() ||
                      tx.title.toLowerCase().includes(ledgerWallet.name.toLowerCase());
                    if (!matchName) return false;
                    if (ledgerFilter === "counter") return tx.reference_id === "TOPUP-COUNTER";
                    if (ledgerFilter === "own") return tx.reference_id !== "TOPUP-COUNTER";
                    return true;
                  })
                  .map((tx) => {
                    const isCounter = tx.reference_id === "TOPUP-COUNTER";
                    return (
                      <div key={tx.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-white">{tx.title}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                isCounter
                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                              }`}
                            >
                              {isCounter ? "Counter Cash" : "Own Cash"}
                            </span>
                            <span className="text-[10px] text-slate-400">{tx.payment_method}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                            {tx.transaction_date} {tx.description ? `• ${tx.description}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            +₹{tx.amount}
                          </span>
                          <button
                            type="button"
                            disabled={reversingTxId === tx.id}
                            onClick={() => handleReverseTopup(tx)}
                            className="rounded-md border border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-600 dark:text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                            title="Reverse Top-up"
                          >
                            {reversingTxId === tx.id ? "..." : "Reverse"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRO FEATURE UPGRADE NOTIFICATION MODAL */}
      {upgradeFeatureName && (
        <div
          className="fixed inset-0 z-[160] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setUpgradeFeatureName(null);
          }}
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25">
                  <Zap size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Upgrade to Pro Plan
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Your 14-day trial ended — Free Basic Plan active
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUpgradeFeatureName(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
              <strong className="text-slate-900 dark:text-white">{upgradeFeatureName}</strong> is a Pro feature. You can keep using basic Daybook, Invoices, Expenses, and Cash In Drawer for free — or upgrade to unlock all Pro tools.
            </p>
            <div className="flex gap-2 pt-1">
              <Link
                href="/dashboard/subscription"
                onClick={() => setUpgradeFeatureName(null)}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-2.5 text-center text-xs font-bold !text-white transition"
              >
                View Plans &amp; Upgrade
              </Link>
              <button
                type="button"
                onClick={() => setUpgradeFeatureName(null)}
                className="rounded-xl border border-slate-300 dark:border-zinc-700 px-3.5 py-2.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                Stay Free
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET BALANCES & DAYBOOK MODAL */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto bg-black/80 p-2 sm:p-4 backdrop-blur-sm animate-fadeIn"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isResetting) setShowResetModal(false);
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0c1322] shadow-2xl overflow-hidden p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  <RotateCcw size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Reset & Clear Balances</h3>
                  <p className="text-[11px] text-slate-400">Choose what to reset. Changes sync permanently to Supabase.</p>
                </div>
              </div>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowResetModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {/* Success message banner */}
            {resetSuccessMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-300">
                <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
                <span>{resetSuccessMsg}</span>
              </div>
            )}

            {/* 3 Explicit Reset Options */}
            <div className="space-y-3 text-xs">
              {/* Option 1: Wallets Only */}
              <div className="rounded-2xl border border-slate-800 bg-[#0e1625] p-4 space-y-2 hover:border-cyan-500/40 transition">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    💼 Reset Portal & Bank Wallets to ₹0 Only
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Safe for Services
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Sets e-District, CSC, Bank, and Other wallet balances to ₹0 in Supabase. <strong className="text-slate-200">Your daybook services, invoices, and sales will stay 100% safe.</strong>
                </p>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={handleResetWalletsOnly}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition disabled:opacity-50"
                >
                  {isResetting ? <RefreshCw size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                  <span>Reset Wallets to ₹0 (Keep Invoices Safe)</span>
                </button>
              </div>

              {/* Option 2: Daybook Only */}
              <div className="rounded-2xl border border-slate-800 bg-[#0e1625] p-4 space-y-2 hover:border-amber-500/40 transition">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    🧾 Clear Daybook Invoices & Cash Drawer
                  </span>
                  <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    Daybook Clear
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Deletes all sales and service invoices from the daybook and Supabase, resetting cash drawer to ₹0. <strong className="text-slate-200">Portal wallet balances will remain untouched.</strong>
                </p>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={handleResetDaybookOnly}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition disabled:opacity-50"
                >
                  {isResetting ? <RefreshCw size={13} className="animate-spin" /> : <Trash2 size={13} />}
                  <span>Clear Daybook Services from Supabase</span>
                </button>
              </div>

              {/* Option 3: Full Reset */}
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/10 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-300 flex items-center gap-1.5">
                    ⚠️ Complete Full Reset to ₹0 (Clean Slate)
                  </span>
                  <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                    Danger
                  </span>
                </div>
                <p className="text-[11px] text-rose-200/80 leading-relaxed">
                  Resets both portal wallets to ₹0 AND deletes all daybook transactions from Supabase.
                </p>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => {
                    if (confirm("Are you sure you want to reset EVERYTHING (both wallets and all daybook transactions) to ₹0? This cannot be undone.")) {
                      handleResetAllComplete();
                    }
                  }}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 py-2 text-xs font-bold text-white transition disabled:opacity-50 shadow-sm"
                >
                  {isResetting ? <RefreshCw size={13} className="animate-spin" /> : <AlertCircle size={13} />}
                  <span>Full Clean Slate (Reset Everything to ₹0)</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowResetModal(false)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collect Partial Khata Payment Modal */}
      {partialPayTx && (() => {
        const due = partialPayTx.payment_split
          ? Math.max(0, Number(partialPayTx.payment_split.credit) || 0)
          : Number(partialPayTx.amount) || 0;
        const paidSoFar = Math.max(0, Number(partialPayTx.amount) - due);
        const payNum = Number(partialPayAmount) || 0;
        const remainingAfter = Math.max(0, Number((due - payNum).toFixed(2)));
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setPartialPayTx(null);
            }}
          >
            <form
              onSubmit={handleSubmitPartialPay}
              className="w-full max-w-sm rounded-3xl border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-[#111736] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Collect Partial Payment
                </h3>
                <button
                  type="button"
                  onClick={() => setPartialPayTx(null)}
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-indigo-800/60 bg-slate-50 dark:bg-indigo-950/50 p-3 text-xs space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">{partialPayTx.customer_name || "Customer"}</div>
                <div className="text-slate-500 dark:text-slate-400">{partialPayTx.title}</div>
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-indigo-800/50 font-mono">
                  <span className="text-slate-600 dark:text-slate-300">Total: ₹{partialPayTx.amount}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Paid: ₹{paidSoFar.toFixed(0)}</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">Due: ₹{due.toFixed(0)}</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                  Amount Received (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={due}
                  step="any"
                  required
                  value={partialPayAmount}
                  onChange={(e) => setPartialPayAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  Remaining after payment: <strong className={remainingAfter <= 0 ? "text-emerald-600" : "text-amber-600"}>₹{remainingAfter.toFixed(0)}</strong>
                  {remainingAfter <= 0 ? " (Marks Fully Settled)" : ""}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(["Cash", "UPI"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPartialPayMethod(m)}
                    className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                      partialPayMethod === m
                        ? m === "UPI"
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200"
                          : "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200"
                        : "border-slate-200 dark:border-indigo-800/70 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {m === "UPI" ? "📱 UPI / Bank" : "💵 Cash"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingPartialPay}
                  className="keep-gradient keep-white flex-1 rounded-xl py-2.5 text-xs font-extrabold shadow-md shadow-indigo-500/25 hover:brightness-110 transition disabled:opacity-60 cursor-pointer"
                  style={{ background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)", color: "#ffffff" }}
                >
                  {savingPartialPay ? "Saving..." : `Record ₹${payNum || 0} (${partialPayMethod})`}
                </button>
                <button
                  type="button"
                  onClick={() => setPartialPayTx(null)}
                  className="rounded-xl border border-slate-200 dark:border-indigo-800/70 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        );
      })()}
    </div>
  );
}
