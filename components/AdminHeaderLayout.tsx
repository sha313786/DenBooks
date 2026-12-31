"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { triggerGlobalLoader } from "@/components/GlobalTransitionLoader";
import { clearTenantCache } from "@/lib/services/tenant";
import ThemeToggle from "@/components/ThemeToggle";
import {
  FrontDeskPlugins,
  getFrontDeskPlugins,
  fetchFrontDeskPlugins,
  saveFrontDeskPlugins,
} from "@/lib/plugins";
import {
  Branch,
  getBranches,
  getActiveBranchIdSync,
  setActiveBranchId,
} from "@/lib/services/branch.service";
import {
  Receipt,
  LogOut,
  Sparkles,
  Settings,
  X,
  CheckCircle2,
  Phone,
  MapPin,
  Building,
  User,
  Users,
  FileText,
  ShoppingBag,
  Clock3,
  CreditCard,
  BarChart3,
  GitBranch,
  LayoutDashboard,
  Landmark,
  Plus,
  Trash2,
  Edit2,
  KeyRound,
  Eye,
  EyeOff,
  Shield,
  Check,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  UserPlus,
  Copy,
  Wallet,
  Lock,
  Unlock,
  QrCode,
  MessageSquare,
  ShieldCheck,
  AlertOctagon,
  ArrowRight,
  Zap,
  ArrowDownRight,
  AlertCircle,
} from "lucide-react";
import {
  Employee,
  EmployeeRole,
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  normalizeRole,
  getRolePermissions,
} from "@/lib/services/employee.service";
import {
  PortalWallet,
  PaymentMethod,
  ServiceChargeItem,
  getPortalWallets,
  createPortalWallet,
  updatePortalWallet,
  deletePortalWallet,
  topupPortalWallet,
  getServiceChargesMaster,
  saveServiceChargesMaster,
  matchesActiveBranch,
} from "@/lib/services/accounts.service";
import {
  TenantSubscription,
  SubscriptionPlan,
  SuperAdminConfig,
  getCurrentTenantSubscription,
  saveTenantSubscription,
  submitPaymentUTR,
  generateUpiUri,
  generateQrCodeImageUrl,
  getSuperAdminConfig,
  fetchSuperAdminConfig,
  saveSuperAdminConfig,
  getDaysRemaining,
  extendTenantSubscription,
} from "@/lib/services/subscription.service";
import {
  StaffAttendanceRecord,
  getDailyAttendance,
} from "@/lib/services/attendance.service";

interface AdminHeaderLayoutProps {
  children: React.ReactNode;
}

export default function AdminHeaderLayout({ children }: AdminHeaderLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [logoUrl, setLogoUrl] = useState("/logo.png");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [stateName, setStateName] = useState("Kerala");
  const [serviceType, setServiceType] = useState("Citizen Service Center / CSC");
  const [trialDaysLeft, setTrialDaysLeft] = useState(14);

  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [copiedSupportEmail, setCopiedSupportEmail] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"profile" | "staff" | "attendance" | "wallets" | "services" | "plugins">("profile");
  const [servicesList, setServicesList] = useState<ServiceChargeItem[]>([]);
  const [newSvcName, setNewSvcName] = useState("");
  const [newSvcCharge, setNewSvcCharge] = useState("");
  const [newSvcCategory, setNewSvcCategory] = useState("Govt Portals");
  const [servicesSavedMsg, setServicesSavedMsg] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [plugins, setPlugins] = useState<FrontDeskPlugins>({
    queueTokens: true,
    receptionIntake: true,
    citizenRequests: true,
  });

  useEffect(() => {
    setPlugins(getFrontDeskPlugins());
    fetchFrontDeskPlugins().then(setPlugins).catch(() => {});
  }, []);
  const [centerCode, setCenterCode] = useState("");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranchId, setActiveBranchIdState] = useState<string>("all");

  useEffect(() => {
    const syncBranches = () => {
      getBranches()
        .then((list) => {
          setBranches(list);
          setActiveBranchIdState(getActiveBranchIdSync());
        })
        .catch(() => {});
    };
    syncBranches();
    window.addEventListener("denbooks:branch-changed", syncBranches);
    return () => window.removeEventListener("denbooks:branch-changed", syncBranches);
  }, []);

  // --- Attendance State ---
  const [attendanceList, setAttendanceList] = useState<StaffAttendanceRecord[]>([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // --- Subscription & Payment State ---
  const [subState, setSubState] = useState<TenantSubscription | null>(null);
  const [superConfig, setSuperConfig] = useState<SuperAdminConfig>(getSuperAdminConfig());
  const [selectedPlan, setSelectedPlan] = useState<"starter" | "pro" | "yearly">("pro");
  const [utrInput, setUtrInput] = useState("");
  const [utrNotes, setUtrNotes] = useState("");
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [utrSuccessMsg, setUtrSuccessMsg] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isEditingModalUpi, setIsEditingModalUpi] = useState(false);
  const [modalEditUpiId, setModalEditUpiId] = useState("");
  const [modalEditPayee, setModalEditPayee] = useState("");
  const [modalUpiError, setModalUpiError] = useState("");
  const [instantPin, setInstantPin] = useState("");
  const [instantPinError, setInstantPinError] = useState("");
  const [instantSwitching, setInstantSwitching] = useState(false);

  // --- Staff Management State ---
  const [staffList, setStaffList] = useState<Employee[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<EmployeeRole>("Staff");
  const [staffPin, setStaffPin] = useState("1234");
  const [staffIsActive, setStaffIsActive] = useState(true);
  const [staffPerms, setStaffPerms] = useState({
    canCreateInvoice: true,
    canManageRequests: false,
    canSettleCredit: true,
    canIssueTokens: false,
    canRecordExpense: true,
  });
  const [visiblePins, setVisiblePins] = useState<Record<string, boolean>>({});
  const [copiedStaffLink, setCopiedStaffLink] = useState(false);
  const [staffActionMsg, setStaffActionMsg] = useState("");

  // --- Wallet / Bank Accounts State ---
  const [walletList, setWalletList] = useState<PortalWallet[]>([]);
  const [loadingWallets, setLoadingWallets] = useState(false);
  const [showWalletForm, setShowWalletForm] = useState(false);
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [walletName, setWalletName] = useState("");
  const [walletCategory, setWalletCategory] = useState<"Govt Portal" | "Utility" | "Banking" | "Other">("Govt Portal");
  const [walletBalance, setWalletBalance] = useState("0");
  const [walletMinAlert, setWalletMinAlert] = useState("1000");
  const [walletActionMsg, setWalletActionMsg] = useState("");

  // --- Top-up Quick State ---
  const [topupTargetWallet, setTopupTargetWallet] = useState<PortalWallet | null>(null);
  const [topupAmount, setTopupAmount] = useState("2000");
  const [topupMethod, setTopupMethod] = useState<PaymentMethod>("UPI");
  const [savingTopup, setSavingTopup] = useState(false);

  // Load Tenant Profile
  async function loadTenantData() {
    if (typeof window !== "undefined") {
      try {
        const { data: userData } = await supabase.auth.getUser();
        const user = userData?.user;
        if (user) {
          const { data: dbTenant } = await supabase
            .from("tenants")
            .select("id, shop_name, name, owner_name, owner_phone, phone, address, state, center_code, service_type, logo_url, is_locked, lock_reason, status, plan, trial_ends_at, subscription_expires_at")
            .eq("id", user.id)
            .maybeSingle();

          const resolvedName =
            dbTenant?.shop_name ||
            dbTenant?.name ||
            user.user_metadata?.shop_name ||
            "DenBooks Center";
          const resolvedOwner =
            dbTenant?.owner_name || user.user_metadata?.full_name || "Owner";
          const resolvedPhone =
            dbTenant?.owner_phone || dbTenant?.phone || user.user_metadata?.phone || "";
          const resolvedAddress = dbTenant?.address || "";
          const resolvedState =
            dbTenant?.state || user.user_metadata?.state || "Kerala";
          const resolvedServiceType =
            dbTenant?.service_type || user.user_metadata?.service_type || "Citizen Service Center / CSC";
          const resolvedCenterCode = dbTenant?.center_code || "";

          setShopName(resolvedName);
          setOwnerName(resolvedOwner);
          setPhone(resolvedPhone);
          setAddress(resolvedAddress);
          setStateName(resolvedState);
          setServiceType(resolvedServiceType);
          setCenterCode(resolvedCenterCode);
          if (dbTenant?.logo_url) setLogoUrl(dbTenant.logo_url);

          // Sync lock/suspend status, plan & remaining days directly from Supabase
          if (dbTenant) {
            const currentSub = getCurrentTenantSubscription();
            const isLockedInDb = Boolean(dbTenant.is_locked || dbTenant.status === "suspended");
            const resolvedExpiry =
              dbTenant.subscription_expires_at ||
              dbTenant.trial_ends_at ||
              currentSub.subscription_expires_at;
            const resolvedDaysLeft = getDaysRemaining(resolvedExpiry);
            setTrialDaysLeft(resolvedDaysLeft);

            const rawStatus = isLockedInDb
              ? "suspended"
              : dbTenant.status || currentSub.status;
            const autoDowngradedToFree =
              !isLockedInDb &&
              rawStatus !== "active" &&
              (rawStatus === "expired" || resolvedDaysLeft <= 0);

            const syncedSub: TenantSubscription = {
              ...currentSub,
              id: dbTenant.id,
              shop_name: resolvedName,
              owner_name: resolvedOwner,
              owner_phone: resolvedPhone,
              state: resolvedState,
              plan: autoDowngradedToFree
                ? "free"
                : (dbTenant.plan as SubscriptionPlan) || currentSub.plan,
              trial_ends_at: dbTenant.trial_ends_at || currentSub.trial_ends_at,
              subscription_expires_at: resolvedExpiry,
              is_locked: isLockedInDb,
              status: isLockedInDb
                ? "suspended"
                : autoDowngradedToFree
                ? "expired"
                : rawStatus,
              lock_reason: isLockedInDb
                ? dbTenant.lock_reason || "Center temporarily suspended by Super Admin."
                : undefined,
            };
            setSubState(syncedSub);
            if (typeof window !== "undefined") {
              localStorage.setItem("denbooks_subscription_state", JSON.stringify(syncedSub));
            }
          }

          localStorage.setItem(
            "denbooks_current_tenant",
            JSON.stringify({
              id: dbTenant?.id || user.id,
              name: resolvedName,
              owner: resolvedOwner,
              phone: resolvedPhone,
              address: resolvedAddress,
              centerCode: resolvedCenterCode,
              serviceType: resolvedServiceType,
              email: user.email || "",
              state: resolvedState,
              logoUrl: dbTenant?.logo_url || "",
            })
          );
          return;
        }
      } catch {}

      const stored = localStorage.getItem("denbooks_current_tenant");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.name && parsed.name !== "My CSC Center" && parsed.name !== "Apex Digital Seva Center") {
            setShopName(parsed.name);
          } else {
            setShopName("");
          }
          if (parsed.owner && parsed.owner !== "Owner" && parsed.owner !== "CSC Operator") {
            setOwnerName(parsed.owner);
          } else {
            setOwnerName("");
          }
          if (parsed.phone && parsed.phone !== "9876543210") {
            setPhone(parsed.phone);
          } else {
            setPhone("");
          }
          if (parsed.address) setAddress(parsed.address);
          if (parsed.logoUrl) setLogoUrl(parsed.logoUrl);
          if (parsed.state) setStateName(parsed.state);
          if (parsed.centerCode && parsed.centerCode !== "KNR059") {
            setCenterCode(parsed.centerCode);
          } else {
            setCenterCode("");
          }
          if (parsed.trialDaysLeft !== undefined) setTrialDaysLeft(parsed.trialDaysLeft);
        } catch {}
      }
    }
  }

  async function loadAttendanceData(dateStr?: string) {
    setLoadingAttendance(true);
    try {
      const records = await getDailyAttendance(dateStr || attendanceDate);
      setAttendanceList(records);
    } catch (e) {
      console.warn("Attendance load error:", e);
    } finally {
      setLoadingAttendance(false);
    }
  }

  // Load Subscription & Super Config
  function loadSubscriptionData() {
    const sub = getCurrentTenantSubscription();
    setSubState((prev) => {
      // Never let stale localStorage unlock a center that DB already marked locked
      if (prev && (prev.is_locked || prev.status === "suspended") && !sub.is_locked && sub.status !== "suspended") {
        return prev;
      }
      return sub;
    });
    setSuperConfig(getSuperAdminConfig());
    fetchSuperAdminConfig().then(setSuperConfig).catch(() => {});
    const exp = sub.subscription_expires_at || sub.trial_ends_at;
    if (exp) {
      setTrialDaysLeft(getDaysRemaining(exp));
    }
  }

  // Real-time automatic listener for changes across settings, tabs, or Super Admin
  useEffect(() => {
    loadSubscriptionData();
    loadTenantData();

    function handleAutoSync() {
      loadSubscriptionData();
      loadTenantData();
      loadSettingsData();
    }

    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleAutoSync);
      window.addEventListener("denbooks_config_updated", handleAutoSync);
      window.addEventListener("denbooks_tenant_updated", handleAutoSync);
    }

    const timer = setInterval(() => {
      loadSubscriptionData();
    }, 4000);

    return () => {
      clearInterval(timer);
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleAutoSync);
        window.removeEventListener("denbooks_config_updated", handleAutoSync);
        window.removeEventListener("denbooks_tenant_updated", handleAutoSync);
      }
    };
  }, []);

  async function handleUtrSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!utrInput.trim() || utrInput.trim().length < 6) {
      alert("Please enter a valid 12-digit UPI UTR transaction reference.");
      return;
    }
    setSubmittingUtr(true);
    try {
      const planIdToSubmit: SubscriptionPlan =
        selectedPlan === "starter" ? "single" : selectedPlan === "pro" ? "pro" : "yearly";
      const amount =
        selectedPlan === "starter"
          ? (superConfig.starter_monthly_price || 199)
          : selectedPlan === "pro"
          ? (superConfig.pro_monthly_price || 349)
          : (superConfig.pro_yearly_price || 1999);

      await submitPaymentUTR({
        plan: planIdToSubmit,
        amount,
        utrNumber: utrInput.trim(),
        notes: utrNotes.trim() || undefined,
        billingCycle: selectedPlan === "yearly" ? "annual" : "monthly",
      });
      setUtrSuccessMsg("UTR submitted! A temporary 24-Hour Grace Pass has been activated while your payment is verified.");
      setUtrInput("");
      setUtrNotes("");
      loadSubscriptionData();
      setTimeout(() => setUtrSuccessMsg(""), 6000);
    } catch (err: any) {
      alert("Error submitting UTR: " + (err?.message || err));
    } finally {
      setSubmittingUtr(false);
    }
  }


  function copyUpiId() {
    navigator.clipboard.writeText(superConfig.upi_id);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  }

  function startEditingModalUpi() {
    setModalEditUpiId(superConfig.upi_id || "denbooks@upi");
    setModalEditPayee(superConfig.payee_name || "DenBooks");
    setModalUpiError("");
    setIsEditingModalUpi(true);
  }

  function handleSaveModalUpi(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const cleanUpi = modalEditUpiId.trim();
    if (!cleanUpi || !cleanUpi.includes("@")) {
      setModalUpiError("Enter a valid UPI ID (e.g. merchant@upi)");
      return;
    }
    const updated = saveSuperAdminConfig({
      upi_id: cleanUpi,
      payee_name: modalEditPayee.trim() || "DenBooks",
    });
    setSuperConfig(updated);
    setIsEditingModalUpi(false);
    setModalUpiError("");
  }

  // Load Staff and Wallet data whenever Settings modal opens
  async function loadSettingsData() {
    setLoadingStaff(true);
    setLoadingWallets(true);
    try {
      const [emps, wList] = await Promise.all([
        getEmployees(),
        getPortalWallets(),
      ]);
      setStaffList(emps);
      setWalletList(wList);
    } catch (e) {
      console.warn("Error loading settings data:", e);
    } finally {
      setLoadingStaff(false);
      setLoadingWallets(false);
    }
  }

  useEffect(() => {
    if (showSettings) {
      loadSettingsData();
      loadSubscriptionData();
      loadTenantData();
    }
  }, [showSettings]);

  // Profile Save with immediate live sync to Supabase, subscription, and other tabs
  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const cleanShop = shopName.trim();
    const cleanOwner = ownerName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();
    const cleanState = stateName;
    const cleanCenterCode = centerCode.trim().toUpperCase();

    let resolvedTenantId: string | undefined = undefined;
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (user) {
        resolvedTenantId = user.id;
        await supabase.from("tenants").upsert(
          {
            id: user.id,
            name: cleanShop || "DenBooks Center",
            shop_name: cleanShop || "DenBooks Center",
            owner_name: cleanOwner || "Owner",
            owner_phone: cleanPhone,
            phone: cleanPhone,
            owner_email: user.email || "",
            address: cleanAddress,
            state: cleanState,
            center_code: cleanCenterCode,
            service_type: serviceType,
            logo_url: logoUrl || undefined,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
      }
    } catch (err) {
      console.warn("Supabase tenant profile save warning:", err);
    }

    const updated = {
      ...(resolvedTenantId ? { id: resolvedTenantId } : {}),
      name: cleanShop,
      owner: cleanOwner,
      phone: cleanPhone,
      address: cleanAddress,
      state: cleanState,
      centerCode: cleanCenterCode,
      serviceType,
      logoUrl: logoUrl || "",
      trialDaysLeft,
    };

    if (typeof window !== "undefined") {
      try {
        const prevRaw = localStorage.getItem("denbooks_current_tenant");
        const prev = prevRaw ? JSON.parse(prevRaw) : {};
        localStorage.setItem("denbooks_current_tenant", JSON.stringify({ ...prev, ...updated }));
      } catch {
        localStorage.setItem("denbooks_current_tenant", JSON.stringify(updated));
      }

      // Also sync into subscription state immediately
      const sub = getCurrentTenantSubscription();
      if (resolvedTenantId) sub.id = resolvedTenantId;
      sub.shop_name = cleanShop;
      sub.owner_name = cleanOwner;
      sub.owner_phone = cleanPhone;
      sub.state = cleanState;
      saveTenantSubscription(sub);
      setSubState({ ...sub });

      // Broadcast changes so any open modal or tab re-renders instantly
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("denbooks_tenant_updated", { detail: updated }));
    }

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 1500);
  }

  // Instant Plan Activation disabled on client — must be verified by Super Admin or via UPI UTR
  async function handleInstantSwitchWithPin() {
    setInstantPinError("Direct PIN activation is disabled for security. Please submit your UPI UTR for verification.");
  }

  // --- Staff Actions ---
  function handleOpenAddStaff() {
    setEditingStaffId(null);
    setStaffName("");
    setStaffPhone("");
    setStaffEmail("");
    setStaffRole("Staff");
    setStaffPin(Math.floor(1000 + Math.random() * 9000).toString());
    setStaffIsActive(true);
    setStaffPerms({
      canCreateInvoice: true,
      canManageRequests: false,
      canSettleCredit: true,
      canIssueTokens: false,
      canRecordExpense: true,
    });
    setShowStaffForm(true);
  }

  function handleOpenEditStaff(emp: Employee) {
    setEditingStaffId(emp.id);
    setStaffName(emp.name);
    setStaffPhone(emp.phone);
    setStaffEmail(emp.email || "");
    setStaffRole(emp.role);
    setStaffPin(emp.pin);
    setStaffIsActive(emp.isActive);
    setStaffPerms({
      canCreateInvoice: emp.permissions?.canCreateInvoice ?? true,
      canManageRequests: emp.permissions?.canManageRequests ?? false,
      canSettleCredit: emp.permissions?.canSettleCredit ?? true,
      canIssueTokens: emp.permissions?.canIssueTokens ?? false,
      canRecordExpense: emp.permissions?.canRecordExpense ?? true,
    });
    setShowStaffForm(true);
  }

  async function handleSaveStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!staffName.trim()) return;

    try {
      if (editingStaffId) {
        await updateEmployee(editingStaffId, {
          name: staffName.trim(),
          phone: staffPhone.trim(),
          email: staffEmail.trim() || undefined,
          role: staffRole,
          pin: staffPin.trim() || "1234",
          isActive: staffIsActive,
          permissions: {
            ...getRolePermissions(staffRole),
            canCreateInvoice: staffPerms.canCreateInvoice,
            canManageRequests: staffPerms.canManageRequests,
            canSettleCredit: staffPerms.canSettleCredit,
            canViewDaybookSummary: true,
            canIssueTokens: staffPerms.canIssueTokens,
            canRecordExpense: staffPerms.canRecordExpense,
          },
        });
        setStaffActionMsg("Staff member updated successfully!");
      } else {
        await createEmployee({
          name: staffName.trim(),
          phone: staffPhone.trim(),
          email: staffEmail.trim() || undefined,
          role: staffRole,
          pin: staffPin.trim() || "1234",
          isActive: staffIsActive,
          permissions: {
            ...getRolePermissions(staffRole),
            canCreateInvoice: staffPerms.canCreateInvoice,
            canManageRequests: staffPerms.canManageRequests,
            canSettleCredit: staffPerms.canSettleCredit,
            canViewDaybookSummary: true,
            canIssueTokens: staffPerms.canIssueTokens,
            canRecordExpense: staffPerms.canRecordExpense,
          },
        });
        setStaffActionMsg("New staff member added successfully!");
      }

      setShowStaffForm(false);
      const updated = await getEmployees();
      setStaffList(updated);
      setTimeout(() => setStaffActionMsg(""), 2000);
    } catch (err: any) {
      alert("Error saving staff: " + (err?.message || err));
    }
  }

  async function handleDeleteStaff(id: string) {
    if (!confirm("Are you sure you want to remove this staff member?")) return;
    try {
      await deleteEmployee(id);
      const updated = await getEmployees();
      setStaffList(updated);
      setStaffActionMsg("Staff member removed.");
      setTimeout(() => setStaffActionMsg(""), 2000);
    } catch (err: any) {
      alert("Error removing staff: " + (err?.message || err));
    }
  }

  async function handleToggleStaffActive(emp: Employee) {
    try {
      await updateEmployee(emp.id, { isActive: !emp.isActive });
      const updated = await getEmployees();
      setStaffList(updated);
    } catch (err: any) {
      alert("Error updating status: " + (err?.message || err));
    }
  }

  function handleCopyStaffLink() {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/staff/login`;
      navigator.clipboard.writeText(url);
      setCopiedStaffLink(true);
      setTimeout(() => setCopiedStaffLink(false), 2000);
    }
  }

  // --- Wallet / Bank Actions ---
  function handleOpenAddWallet() {
    setEditingWalletId(null);
    setWalletName("");
    setWalletCategory("Govt Portal");
    setWalletBalance("0");
    setWalletMinAlert("1000");
    setShowWalletForm(true);
  }

  function handleOpenEditWallet(w: PortalWallet) {
    setEditingWalletId(w.id);
    setWalletName(w.name);
    setWalletCategory(w.category as any);
    setWalletBalance(w.balance.toString());
    setWalletMinAlert(w.min_alert_balance.toString());
    setShowWalletForm(true);
  }

  async function handleSaveWallet(e: React.FormEvent) {
    e.preventDefault();
    if (!walletName.trim()) return;

    try {
      const bal = parseFloat(walletBalance) || 0;
      const minAlert = parseFloat(walletMinAlert) || 500;

      if (editingWalletId) {
        await updatePortalWallet(editingWalletId, {
          name: walletName.trim(),
          category: walletCategory,
          balance: bal,
          min_alert_balance: minAlert,
        });
        setWalletActionMsg("Account details updated successfully!");
      } else {
        await createPortalWallet({
          name: walletName.trim(),
          category: walletCategory,
          balance: bal,
          min_alert_balance: minAlert,
        });
        setWalletActionMsg("New bank / portal account created!");
      }

      setShowWalletForm(false);
      const updated = await getPortalWallets();
      setWalletList(updated);
      setTimeout(() => setWalletActionMsg(""), 2000);
    } catch (err: any) {
      alert("Error saving account: " + (err?.message || err));
    }
  }

  async function handleDeleteWallet(id: string) {
    if (!confirm("Are you sure you want to delete this bank/portal account?")) return;
    try {
      await deletePortalWallet(id);
      const updated = await getPortalWallets();
      setWalletList(updated);
      setWalletActionMsg("Account deleted.");
      setTimeout(() => setWalletActionMsg(""), 2000);
    } catch (err: any) {
      alert("Error deleting account: " + (err?.message || err));
    }
  }

  async function handleExecuteTopup(e: React.FormEvent) {
    e.preventDefault();
    if (!topupTargetWallet) return;
    const amt = parseFloat(topupAmount);
    if (isNaN(amt) || amt <= 0) {
      alert("Please enter a valid top-up amount.");
      return;
    }

    setSavingTopup(true);
    try {
      await topupPortalWallet(topupTargetWallet.id, amt, topupMethod);
      const updated = await getPortalWallets();
      setWalletList(updated);
      setTopupTargetWallet(null);
      setWalletActionMsg(`Deposited ₹${amt} to ${topupTargetWallet.name}!`);
      setTimeout(() => setWalletActionMsg(""), 2000);
    } catch (err: any) {
      alert("Error depositing balance: " + (err?.message || err));
    } finally {
      setSavingTopup(false);
    }
  }

  const navLinks = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Daybook", href: "/dashboard/daybook", icon: FileText },
    { label: "Customer Khata", href: "/dashboard/khata", icon: Clock3 },
    { label: "Monthly Reports", href: "/dashboard/reports", icon: BarChart3 },
    { label: "Branches", href: "/dashboard/branches", icon: GitBranch },
    { label: "Manage Staff", href: "/dashboard/staff", icon: Users },
    { label: "Subscription", href: "/dashboard/subscription", icon: CreditCard },
  ];

  // Dynamic pricing calculations based on live Super Admin settings
  const starterPrice = superConfig.starter_monthly_price || 199;
  const proPrice = superConfig.pro_monthly_price || 349;
  const proYearlyPrice = superConfig.pro_yearly_price || 1999;
  const currentPlanAmount =
    selectedPlan === "starter"
      ? starterPrice
      : selectedPlan === "pro"
      ? proPrice
      : proYearlyPrice;
  const yearlySavingsPct =
    proPrice * 12 > proYearlyPrice
      ? Math.round(((proPrice * 12 - proYearlyPrice) / (proPrice * 12)) * 100)
      : 52;

  return (
    <div className="min-h-screen bg-[#f3f5fc] dark:bg-[#0b1026] text-slate-900 dark:text-slate-100 flex font-sans">
      {/* ===== DESKTOP DEEP NAVY SIDEBAR (Mockup Match) ===== */}
      <aside
        className="keep-gradient keep-white hidden lg:flex w-60 shrink-0 flex-col justify-between sticky top-0 h-screen px-4 py-5 text-white overflow-y-auto border-r border-indigo-950/60"
        style={{
          background: "linear-gradient(180deg, #0d1440 0%, #11194f 60%, #182369 100%)",
        }}
      >
        <div className="space-y-6">
          {/* Center Brand */}
          <Link href="/dashboard" className="flex flex-col items-center text-center gap-2 pt-1 group">
            <img
              src={logoUrl || "/logo.png"}
              alt="DenBooks Logo"
              className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white/20 shadow-lg group-hover:scale-105 transition"
            />
            <div>
              <p className="text-sm font-extrabold tracking-wide text-white keep-white uppercase">
                {shopName || "DenBooks"}
              </p>
              <p className="text-[11px] text-indigo-200/80 keep-white font-medium mt-0.5">
                {ownerName || "Center Owner"} · {stateName}
              </p>
            </div>
          </Link>

          {/* Compact Branch Switcher */}
          {branches.length > 1 && (
            <div className="px-0.5">
              <label className="keep-white text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: "rgba(199, 210, 254, 0.72)" }}>
                Active Branch
              </label>
              <select
                value={activeBranchId}
                onChange={async (e) => {
                  const val = e.target.value;
                  setActiveBranchIdState(val);
                  await setActiveBranchId(val);
                }}
                aria-label="Switch active branch"
                className="keep-gradient keep-white w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-300 cursor-pointer"
                style={{ color: "#ffffff", backgroundColor: "rgba(255,255,255,0.10)" }}
              >
                <option value="all" className="text-slate-900 bg-white">All Branches ({branches.length})</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id} className="text-slate-900 bg-white">
                    {b.name}{b.code ? ` (${b.code})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Primary Nav */}
          <nav className="space-y-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`keep-gradient flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${
                    isActive
                      ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-[0_8px_20px_rgba(79,70,229,0.4)]"
                      : "text-indigo-100/80 keep-white hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={16} className="shrink-0 text-white keep-white" />
                  <span className="text-white keep-white">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Secondary Actions */}
          <div className="pt-4 border-t border-white/10 space-y-1.5">
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-medium text-indigo-100/80 keep-white hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <Settings size={16} className="shrink-0 text-indigo-200 keep-white" />
              <span className="text-white keep-white">Settings</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSupportModal(true)}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-medium text-indigo-100/80 keep-white hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <MessageSquare size={16} className="shrink-0 text-indigo-200 keep-white" />
              <span className="text-white keep-white">Help &amp; Support</span>
            </button>
          </div>
        </div>

        {/* Bottom Upgrade Card */}
        <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm p-4 text-center space-y-2.5">
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
            <Sparkles size={15} />
          </div>
          <p className="text-xs font-bold text-white keep-white leading-snug">
            {subState && !subState.is_locked && subState.status === "active"
              ? `${subState.plan === "yearly" ? "Pro" : "Active"} License`
              : "Upgrade to Pro Plan"}
          </p>
          <Link
            href="/dashboard/subscription"
            className="block w-full rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 py-1.5 text-[11px] font-bold text-white keep-white transition"
          >
            View Plans &rarr;
          </Link>
        </div>
      </aside>

      {/* ===== RIGHT COLUMN: TOP BAR + MAIN CONTENT ===== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Crisp Floating Top Bar */}
        <header className="border-b border-slate-200/80 dark:border-indigo-900/50 bg-white/95 dark:bg-[#111736]/95 backdrop-blur-md px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between lg:justify-end gap-3 sticky top-0 z-40 shadow-[0_2px_12px_rgba(37,43,104,0.05)]">
          {/* Mobile Brand */}
          <div className="flex lg:hidden items-center gap-2.5">
            <Link href="/dashboard" className="flex h-8 w-8 shrink-0 items-center justify-center">
              <img
                src={logoUrl || "/logo.png"}
                alt="DenBooks Logo"
                className="h-8 w-8 rounded-lg object-cover"
              />
            </Link>
            <div>
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">{shopName || "DenBooks"}</span>
            </div>
          </div>

          {/* Horizontal Nav Pills (mobile/tablet only — desktop uses left sidebar) */}
          <nav className="flex lg:hidden flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 dark:border-indigo-900/60 bg-slate-50 dark:bg-indigo-950/60 p-1 max-w-full">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`keep-gradient inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    isActive
                      ? "bg-gradient-to-r from-[#5b3ff5] to-[#2f6bff] text-white keep-white font-bold shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white dark:hover:bg-indigo-900/50"
                  }`}
                >
                  <Icon size={13} className={isActive ? "text-white keep-white" : ""} />
                  <span className={isActive ? "text-white keep-white" : ""}>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Secondary Actions */}
          <div className="flex items-center gap-2">
            {/* Subscription Status Indicator */}
            {subState && (
              <Link
                href="/dashboard/subscription"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition shadow-2xs ${
                  subState.is_locked || subState.status === "suspended"
                    ? "border-rose-300 dark:border-rose-500/50 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    : subState.plan === "free" || subState.status === "expired"
                    ? "border-indigo-300 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : subState.status === "trial"
                    ? "border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    : "border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                }`}
                title="Click to view subscription & license management"
              >
                {subState.is_locked || subState.status === "suspended" ? (
                  <>
                    <Lock size={12} />
                    <span>Suspended</span>
                  </>
                ) : subState.plan === "free" || subState.status === "expired" ? (
                  <>
                    <Zap size={12} />
                    <span>Free Plan · Upgrade</span>
                  </>
                ) : subState.status === "trial" ? (
                  <>
                    <Clock3 size={12} />
                    <span>Trial: {getDaysRemaining(subState.subscription_expires_at)}d left</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={12} />
                    <span>{subState.plan === "yearly" ? "Pro" : "Monthly"}: {getDaysRemaining(subState.subscription_expires_at)}d</span>
                  </>
                )}
              </Link>
            )}

            {/* Front Desk Shortcut */}
            <Link
              href="/staff"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition"
            >
              <span>Front Desk &rarr;</span>
            </Link>

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* Settings Button (mobile/tablet) */}
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-indigo-800 bg-white dark:bg-indigo-950/60 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition cursor-pointer"
              title="Center Profile, Staff, Wallets & Subscription"
            >
              <Settings size={14} className="text-indigo-600 dark:text-indigo-300" />
            </button>

            <button
              type="button"
              onClick={async () => {
                triggerGlobalLoader("Signing out...");
                try {
                  await supabase.auth.signOut({ scope: "local" });
                  await fetch("/api/staff/logout", { method: "POST" });
                } catch {}
                if (typeof document !== "undefined") {
                  clearTenantCache();
                  try {
                    localStorage.removeItem("dd_staff_session_v2");
                    localStorage.removeItem("dd_staff_session_v1");
                  } catch {}
                  window.location.href = "/";
                } else {
                  router.push("/");
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 transition px-2 py-1.5 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={14} />
              <span className="hidden xl:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>

      {/* COMPREHENSIVE SETTINGS MODAL */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-2 sm:p-4 md:p-6 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl rounded-3xl border border-slate-800 bg-[#0c1322] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#10182b] px-6 py-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">
                  {settingsTab === "profile" && <Settings size={18} />}
                  {settingsTab === "staff" && <Users size={18} />}
                  {settingsTab === "attendance" && <Clock3 size={18} />}
                  {settingsTab === "wallets" && <Landmark size={18} />}
                  {settingsTab === "services" && <Receipt size={18} />}
                  {settingsTab === "plugins" && <Zap size={18} />}
                </div>
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    {settingsTab === "profile" && "Center Profile & Settings"}
                    {settingsTab === "staff" && "Staff & Operator Management"}
                    {settingsTab === "attendance" && "Staff Daily Attendance Register"}
                    {settingsTab === "wallets" && "Bank & Portal Accounts"}
                    {settingsTab === "services" && "Services & Default Rates"}
                    {settingsTab === "plugins" && "Front Desk Plugins"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {settingsTab === "profile" && "Configure shop details printed on thermal receipts and invoices."}
                    {settingsTab === "staff" && "Manage front desk staff logins, PIN codes, and desk permissions."}
                    {settingsTab === "attendance" && "View operator punch-in/out timestamps, shift hours, and daily attendance."}
                    {settingsTab === "wallets" && "Monitor and configure digital portal balances and bank accounts."}
                    {settingsTab === "services" && "Edit default service charges, add new services, or remove old ones."}
                    {settingsTab === "plugins" && "Enable or disable modular Front Desk & Staff Portal features."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSettings(false);
                  setShowStaffForm(false);
                  setShowWalletForm(false);
                  setTopupTargetWallet(null);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Settings Tab Navigation */}
            <div className="flex border-b border-slate-800 bg-[#080e1b] px-6 shrink-0 overflow-x-auto">
              <button
                type="button"
                onClick={() => setSettingsTab("profile")}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition whitespace-nowrap ${
                  settingsTab === "profile"
                    ? "border-cyan-400 text-cyan-400 bg-cyan-950/20"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Building size={14} />
                <span>Center Profile</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("staff")}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition whitespace-nowrap ${
                  settingsTab === "staff"
                    ? "border-cyan-400 text-cyan-400 bg-cyan-950/20"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Users size={14} />
                <span>Staff Management</span>
                <span className="rounded-full bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300 font-mono">
                  {staffList.filter((emp) => matchesActiveBranch(emp.branch_id, activeBranchId)).length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsTab("attendance");
                  loadAttendanceData();
                }}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition whitespace-nowrap ${
                  settingsTab === "attendance"
                    ? "border-cyan-400 text-cyan-400 bg-cyan-950/20"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Clock3 size={14} />
                <span>Daily Attendance</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("wallets")}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition whitespace-nowrap ${
                  settingsTab === "wallets"
                    ? "border-cyan-400 text-cyan-400 bg-cyan-950/20"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Landmark size={14} />
                <span>Bank & Wallets</span>
                <span className="rounded-full bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300 font-mono">
                  {walletList.filter((w) => matchesActiveBranch(w.branch_id, activeBranchId)).length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsTab("services");
                  setServicesList(getServiceChargesMaster());
                  setServicesSavedMsg("");
                }}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition whitespace-nowrap ${
                  settingsTab === "services"
                    ? "border-cyan-400 text-cyan-400 bg-cyan-950/20"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Receipt size={14} />
                <span>Services &amp; Rates</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("plugins")}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition whitespace-nowrap ${
                  settingsTab === "plugins"
                    ? "border-cyan-400 text-cyan-400 bg-cyan-950/20"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Zap size={14} />
                <span>Front Desk Plugins</span>
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* TAB 1: CENTER PROFILE */}
              {settingsTab === "profile" && (
                <div>
                  {saveSuccess && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 animate-fadeIn">
                      <CheckCircle2 size={16} />
                      <span>Center profile settings saved successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                        <Building size={14} className="text-cyan-400" />
                        <span>Shop / Center Name</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        placeholder="e.g. Digital Seva Kendra"
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                          <User size={14} className="text-cyan-400" />
                          <span>Owner / Operator Name</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          placeholder="Owner or Manager Name"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                          <Phone size={14} className="text-cyan-400" />
                          <span>Contact Phone / WhatsApp</span>
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                          <MapPin size={14} className="text-cyan-400" />
                          <span>State</span>
                        </label>
                        <select
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                        >
                          <option value="Kerala">Kerala</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Delhi">Delhi</option>
                          <option value="Uttar Pradesh">Uttar Pradesh</option>
                          <option value="Other">Other State</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                          <MapPin size={14} className="text-cyan-400" />
                          <span>Address / Town</span>
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. Main Market, Near Bus Stand"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
                        <Building size={14} className="text-cyan-400" />
                        <span>Shop Service Type</span>
                      </label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option value="Citizen Service Center / CSC">Citizen Service Center / CSC</option>
                        <option value="Akshaya Center">Akshaya Center</option>
                        <option value="DTP / Printing / Xerox">DTP / Printing / Xerox</option>
                        <option value="Cyber Cafe / Online Services">Cyber Cafe / Online Services</option>
                        <option value="Mobile / Electronics Shop">Mobile / Electronics Shop</option>
                        <option value="General Retail / Other">General Retail / Other</option>
                      </select>
                    </div>

                    {/* Center Identifier / Invoice Prefix Code */}
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                          <Sparkles size={14} className="text-cyan-400" />
                          <span>Center Audit Code / Invoice Prefix</span>
                        </label>
                        <span className="font-mono text-[11px] font-bold text-cyan-300 bg-cyan-950/80 border border-cyan-800/60 px-2 py-0.5 rounded">
                          Preview: INV/{centerCode.trim() ? `${centerCode.trim()}/` : ""}6728
                        </span>
                      </div>
                      <input
                        type="text"
                        value={centerCode}
                        onChange={(e) => setCenterCode(e.target.value.toUpperCase())}
                        placeholder="e.g. CSC4821, AKSHAYA-01, KL-05"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-mono font-bold text-cyan-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none uppercase"
                      />
                      <p className="text-[10px] text-slate-400 mt-1.5">
                        Center identifier printed on citizen receipts (optional). Leave blank if not required.
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowSettings(false)}
                        className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-cyan-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition shadow-md shadow-cyan-400/20"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: STAFF MANAGEMENT */}
              {settingsTab === "staff" && (
                <div className="space-y-4">
                  {staffActionMsg && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      <CheckCircle2 size={15} />
                      <span>{staffActionMsg}</span>
                    </div>
                  )}

                  {/* Staff Top Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">Registered Front Desk Staff:</span>
                      <span className="text-xs font-mono text-cyan-400 font-bold bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded-full">
                        {staffList.filter((emp) => matchesActiveBranch(emp.branch_id, activeBranchId)).length} Active Operators
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyStaffLink}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-500 transition"
                        title="Copy Staff Login URL (/staff/login)"
                      >
                        {copiedStaffLink ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        <span>{copiedStaffLink ? "Link Copied!" : "Copy Login Link"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleOpenAddStaff}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition shadow-sm"
                      >
                        <UserPlus size={14} />
                        <span>Add New Staff</span>
                      </button>
                    </div>
                  </div>

                  {/* Add / Edit Staff Form Drawer */}
                  {showStaffForm && (
                    <div className="rounded-2xl border border-cyan-500/40 bg-[#0e1728] p-4 space-y-3.5 shadow-xl">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                          <UserPlus size={14} />
                          <span>{editingStaffId ? "Edit Staff Member" : "Add New Front Desk Operator"}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowStaffForm(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <form onSubmit={handleSaveStaff} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Full Name *</label>
                            <input
                              type="text"
                              required
                              value={staffName}
                              onChange={(e) => setStaffName(e.target.value)}
                              placeholder="e.g. Rahul Verma"
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Role</label>
                            <select
                              value={staffRole}
                              onChange={(e) => setStaffRole(e.target.value as EmployeeRole)}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                            >
                              <option value="Counter Staff">Counter Staff (Desk)</option>
                              <option value="Operator">Operator (Services)</option>
                              <option value="Receptionist">Receptionist (Front)</option>
                              <option value="Business Owner">Business Owner (Admin)</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Mobile Phone</label>
                            <input
                              type="tel"
                              value={staffPhone}
                              onChange={(e) => setStaffPhone(e.target.value)}
                              placeholder="10-digit mobile number"
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">4-Digit Login PIN *</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                required
                                maxLength={6}
                                value={staffPin}
                                onChange={(e) => setStaffPin(e.target.value)}
                                placeholder="1234"
                                className="w-full font-mono text-center tracking-widest font-black rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-cyan-300 focus:border-cyan-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setStaffPin(Math.floor(1000 + Math.random() * 9000).toString())}
                                className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                                title="Generate Random PIN"
                              >
                                Auto
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Permissions Toggles */}
                        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-2">
                          <label className="text-[11px] font-bold text-slate-300 block">Operator Permissions:</label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={staffPerms.canCreateInvoice}
                                onChange={(e) => setStaffPerms({ ...staffPerms, canCreateInvoice: e.target.checked })}
                                className="rounded accent-cyan-400"
                              />
                              <span>Create Invoices & POS Bills</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={staffPerms.canManageRequests}
                                onChange={(e) => setStaffPerms({ ...staffPerms, canManageRequests: e.target.checked })}
                                className="rounded accent-cyan-400"
                              />
                              <span>Process Service Requests</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={staffPerms.canSettleCredit}
                                onChange={(e) => setStaffPerms({ ...staffPerms, canSettleCredit: e.target.checked })}
                                className="rounded accent-cyan-400"
                              />
                              <span>Settle Customer Khata</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={staffPerms.canRecordExpense}
                                onChange={(e) => setStaffPerms({ ...staffPerms, canRecordExpense: e.target.checked })}
                                className="rounded accent-cyan-400"
                              />
                              <span>Record Cash Drawer Expenses</span>
                            </label>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowStaffForm(false)}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-xl bg-cyan-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 shadow-sm"
                          >
                            {editingStaffId ? "Save Changes" : "Create Operator"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Staff List */}
                  {loadingStaff ? (
                    <div className="text-center py-8 text-xs text-slate-400">Loading staff records...</div>
                  ) : staffList.filter((emp) => matchesActiveBranch(emp.branch_id, activeBranchId)).length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center space-y-2">
                      <Users size={32} className="mx-auto text-slate-600" />
                      <p className="text-xs font-bold text-slate-300">No Staff Members Registered Yet</p>
                      <p className="text-[11px] text-slate-500">
                        Add your operators and cashiers so they can log in via PIN at /staff/login.
                      </p>
                      <button
                        type="button"
                        onClick={handleOpenAddStaff}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-slate-950"
                      >
                        <UserPlus size={14} />
                        <span>Add First Staff</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-2.5">
                      {staffList.filter((emp) => matchesActiveBranch(emp.branch_id, activeBranchId)).map((emp) => {
                        const isPinVisible = !!visiblePins[emp.id];
                        return (
                          <div
                            key={emp.id}
                            className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 transition ${
                              emp.isActive
                                ? "border-slate-800/90 bg-[#0e1626]"
                                : "border-slate-800/50 bg-slate-950/40 opacity-70"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold text-xs">
                                {emp.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white text-xs">{emp.name}</span>
                                  <span className="rounded-md border border-cyan-800/50 bg-cyan-950/80 px-1.5 py-0.5 text-[9.5px] font-bold text-cyan-300">
                                    {emp.role}
                                  </span>
                                  {!emp.isActive && (
                                    <span className="rounded-md bg-rose-950/80 border border-rose-800/50 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-300">
                                      Suspended
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                                  Phone: {emp.phone || "Not set"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {/* PIN display */}
                              <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs">
                                <KeyRound size={12} className="text-slate-400" />
                                <span className="font-mono font-bold text-cyan-300">
                                  {isPinVisible ? emp.pin : "••••"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setVisiblePins({ ...visiblePins, [emp.id]: !isPinVisible })}
                                  className="text-slate-400 hover:text-white ml-1"
                                  title="Toggle PIN Visibility"
                                >
                                  {isPinVisible ? <EyeOff size={12} /> : <Eye size={12} />}
                                </button>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStaffActive(emp)}
                                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                                    emp.isActive
                                      ? "border-emerald-500/30 text-emerald-400 hover:border-emerald-500"
                                      : "border-slate-700 text-slate-400 hover:text-white"
                                  }`}
                                  title={emp.isActive ? "Click to Suspend" : "Click to Activate"}
                                >
                                  {emp.isActive ? "Active" : "Activate"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditStaff(emp)}
                                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white transition"
                                  title="Edit Staff"
                                >
                                  <Edit2 size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteStaff(emp.id)}
                                  className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:border-rose-500 transition"
                                  title="Remove Staff"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-2 text-right">
                    <Link
                      href="/dashboard/staff"
                      onClick={() => setShowSettings(false)}
                      className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                    >
                      <span>Open Full Employee Management Hub</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              )}

              {/* TAB: DAILY ATTENDANCE REGISTER */}
              {settingsTab === "attendance" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">Daily Staff Attendance</span>
                      <span className="text-xs font-mono text-cyan-400 font-bold bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded-full">
                        {attendanceList.length} Punched Today
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => {
                          setAttendanceDate(e.target.value);
                          loadAttendanceData(e.target.value);
                        }}
                        className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-white outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => loadAttendanceData(attendanceDate)}
                        className="p-1.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
                        title="Refresh attendance"
                      >
                        <RefreshCw size={13} className={loadingAttendance ? "animate-spin" : ""} />
                      </button>
                    </div>
                  </div>

                  {loadingAttendance ? (
                    <div className="py-8 text-center text-slate-400 flex items-center justify-center gap-2">
                      <RefreshCw size={16} className="animate-spin text-cyan-400" />
                      <span>Loading attendance records...</span>
                    </div>
                  ) : attendanceList.length === 0 ? (
                    <div className="py-8 text-center rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6">
                      <Clock3 size={28} className="mx-auto text-slate-600 mb-2" />
                      <p className="text-xs font-semibold text-slate-300">No punch records found for {attendanceDate}</p>
                      <p className="text-[11px] text-slate-500 mt-1">Staff punch in automatically via the Front Desk counter interface.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-800 bg-[#121b2f] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <tr>
                            <th className="px-3 py-2.5">Staff Name</th>
                            <th className="px-3 py-2.5">Role</th>
                            <th className="px-3 py-2.5">Punch In</th>
                            <th className="px-3 py-2.5">Punch Out</th>
                            <th className="px-3 py-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-200">
                          {attendanceList.map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-800/40">
                              <td className="px-3 py-2 font-bold text-white">{rec.employee_name}</td>
                              <td className="px-3 py-2 text-slate-400">{rec.role}</td>
                              <td className="px-3 py-2 font-mono text-emerald-400 font-semibold">{rec.punch_in || "—"}</td>
                              <td className="px-3 py-2 font-mono text-cyan-400">{rec.punch_out || "Active"}</td>
                              <td className="px-3 py-2">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  rec.status === "Present"
                                    ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                                    : "bg-amber-950 text-amber-300 border border-amber-800"
                                }`}>
                                  {rec.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: BANK & WALLETS MANAGEMENT */}
              {settingsTab === "wallets" && (
                <div className="space-y-4">
                  {walletActionMsg && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      <CheckCircle2 size={15} />
                      <span>{walletActionMsg}</span>
                    </div>
                  )}

                  {/* Wallet Top Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">Bank Accounts & Portals:</span>
                      <span className="text-xs font-mono text-cyan-400 font-bold bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded-full">
                        Total: ₹{walletList.reduce((s, w) => s + w.balance, 0).toLocaleString("en-IN")}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenAddWallet}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition shadow-sm"
                    >
                      <Plus size={14} />
                      <span>Add Bank / Portal</span>
                    </button>
                  </div>

                  {/* Add / Edit Wallet Form */}
                  {showWalletForm && (
                    <div className="rounded-2xl border border-cyan-500/40 bg-[#0e1728] p-4 space-y-3.5 shadow-xl">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                          <Landmark size={14} />
                          <span>{editingWalletId ? "Edit Account Details" : "Add New Bank / Portal Account"}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowWalletForm(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <form onSubmit={handleSaveWallet} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                              Account / Portal Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={walletName}
                              onChange={(e) => setWalletName(e.target.value)}
                              placeholder="e.g. State Bank of India or UTIITSL PAN"
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Category</label>
                            <select
                              value={walletCategory}
                              onChange={(e) => setWalletCategory(e.target.value as any)}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                            >
                              <option value="Govt Portal">Govt Portal (CSC, e-District)</option>
                              <option value="Banking">Banking (SBI, Current A/c, AEPS)</option>
                              <option value="Utility">Utility (Electricity, Water, Bills)</option>
                              <option value="Other">Other Wallet</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                              {editingWalletId ? "Current Balance (₹)" : "Initial Balance (₹)"}
                            </label>
                            <input
                              type="number"
                              step="any"
                              value={walletBalance}
                              onChange={(e) => setWalletBalance(e.target.value)}
                              placeholder="0"
                              className="w-full font-mono font-bold rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-emerald-400 focus:border-cyan-400 outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                              Min Balance Alert Threshold (₹)
                            </label>
                            <input
                              type="number"
                              step="any"
                              value={walletMinAlert}
                              onChange={(e) => setWalletMinAlert(e.target.value)}
                              placeholder="1000"
                              className="w-full font-mono font-bold rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-amber-300 focus:border-cyan-400 outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowWalletForm(false)}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-xl bg-cyan-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 shadow-sm"
                          >
                            {editingWalletId ? "Save Account" : "Create Account"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Quick Top-up Modal in Settings */}
                  {topupTargetWallet && (
                    <div className="rounded-2xl border border-amber-500/40 bg-[#161a29] p-4 space-y-3 shadow-xl">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <Plus size={14} />
                          <span>Deposit / Top Up: {topupTargetWallet.name}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setTopupTargetWallet(null)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <form onSubmit={handleExecuteTopup} className="space-y-3">
                        <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                          <span className="text-xs text-slate-400">Current Balance:</span>
                          <span className="font-mono text-sm font-black text-white">
                            ₹{topupTargetWallet.balance.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Top-up Amount (₹) *</label>
                            <input
                              type="number"
                              required
                              min="0.01"
                              step="any"
                              value={topupAmount}
                              onChange={(e) => setTopupAmount(e.target.value)}
                              placeholder="2000"
                              className="w-full font-mono font-bold rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-emerald-400 focus:border-cyan-400 outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Source Payment Mode</label>
                            <select
                              value={topupMethod}
                              onChange={(e) => setTopupMethod(e.target.value as PaymentMethod)}
                              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
                            >
                              <option value="UPI">UPI / Scanner</option>
                              <option value="Cash">Cash Drawer</option>
                              <option value="Bank Transfer">Net Banking / Transfer</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setTopupTargetWallet(null)}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingTopup}
                            className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 shadow-sm"
                          >
                            {savingTopup ? "Depositing..." : "Confirm Deposit"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Wallets Cards List */}
                  {loadingWallets ? (
                    <div className="text-center py-8 text-xs text-slate-400">Loading bank & portal accounts...</div>
                  ) : walletList.filter((w) => matchesActiveBranch(w.branch_id, activeBranchId)).length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center space-y-2">
                      <Landmark size={32} className="mx-auto text-slate-600" />
                      <p className="text-xs font-bold text-slate-300">No Bank or Portal Accounts Found</p>
                      <button
                        type="button"
                        onClick={handleOpenAddWallet}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-slate-950"
                      >
                        <Plus size={14} />
                        <span>Add First Account</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {walletList.filter((w) => matchesActiveBranch(w.branch_id, activeBranchId)).map((wallet) => {
                        const isLow = wallet.balance <= wallet.min_alert_balance;
                        return (
                          <div
                            key={wallet.id}
                            className="rounded-2xl border border-slate-800/90 bg-[#0e1626] p-4 flex flex-col justify-between hover:border-slate-700 transition"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="rounded-md border border-cyan-800/50 bg-cyan-950/80 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                                  {wallet.category}
                                </span>
                                {isLow && (
                                  <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2 py-0.5 rounded-md">
                                    <AlertTriangle size={11} />
                                    <span>Low Balance</span>
                                  </span>
                                )}
                              </div>

                              <h3 className="font-bold text-white text-sm truncate" title={wallet.name}>
                                {wallet.name}
                              </h3>

                              <div className="mt-3 flex items-baseline justify-between">
                                <div>
                                  <span className="text-[10px] text-slate-400 block">Available Balance</span>
                                  <span className="font-mono text-xl font-black text-white">
                                    ₹ {wallet.balance.toLocaleString("en-IN")}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  Min alert: ₹{wallet.min_alert_balance}
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() => {
                                  setTopupTargetWallet(wallet);
                                  setTopupAmount("2000");
                                }}
                                className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition"
                              >
                                <Plus size={12} />
                                <span>Deposit / Top Up</span>
                              </button>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditWallet(wallet)}
                                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white transition"
                                  title="Edit Account Details"
                                >
                                  <Edit2 size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWallet(wallet.id)}
                                  className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:border-rose-500 transition"
                                  title="Delete Account"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: SERVICES & RATES */}
              {settingsTab === "services" && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-800 bg-[#080e1b] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">Add New Service</h4>
                        <p className="text-xs text-slate-400">Appears automatically in Add Invoice suggestions.</p>
                      </div>
                      {servicesSavedMsg && (
                        <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                          {servicesSavedMsg}
                        </span>
                      )}
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Service name (e.g. Ration Card Update)"
                        value={newSvcName}
                        onChange={(e) => setNewSvcName(e.target.value)}
                        className="sm:col-span-5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                      />
                      <select
                        value={newSvcCategory}
                        onChange={(e) => setNewSvcCategory(e.target.value)}
                        className="sm:col-span-3 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
                      >
                        <option value="Govt Portals">Govt Portals</option>
                        <option value="e-District">e-District</option>
                        <option value="Transport RTO">Transport RTO</option>
                        <option value="Utility Bills">Utility Bills</option>
                        <option value="Citizen Services">Citizen Services</option>
                        <option value="Office Services">Office Services</option>
                        <option value="Exam Portals">Exam Portals</option>
                        <option value="Other">Other</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="Charge ₹"
                        value={newSvcCharge}
                        onChange={(e) => setNewSvcCharge(e.target.value)}
                        className="sm:col-span-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-mono font-bold text-cyan-300 outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newSvcName.trim()) return;
                          const added: ServiceChargeItem = {
                            id: `sc-${Date.now()}`,
                            serviceName: newSvcName.trim(),
                            defaultCharge: parseFloat(newSvcCharge) || 0,
                            category: newSvcCategory,
                          };
                          const updated = [added, ...servicesList];
                          setServicesList(updated);
                          saveServiceChargesMaster(updated);
                          setNewSvcName("");
                          setNewSvcCharge("");
                          setServicesSavedMsg("Added & Saved!");
                          setTimeout(() => setServicesSavedMsg(""), 2500);
                        }}
                        className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-3 py-2 text-xs font-bold text-slate-950 transition cursor-pointer"
                      >
                        <Plus size={13} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Saved Services ({servicesList.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          saveServiceChargesMaster(servicesList);
                          setServicesSavedMsg("All rates saved!");
                          setTimeout(() => setServicesSavedMsg(""), 2500);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                      >
                        <CheckCircle2 size={13} />
                        <span>Save Changes</span>
                      </button>
                    </div>
                    <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-[#080e1b] max-h-72 overflow-y-auto">
                      {servicesList.map((svc, idx) => (
                        <div key={svc.id} className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3.5 py-2.5">
                          <div className="min-w-0 flex-1">
                            <input
                              type="text"
                              value={svc.serviceName}
                              onChange={(e) => {
                                const val = e.target.value;
                                setServicesList((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, serviceName: val } : item))
                                );
                              }}
                              className="w-full rounded-lg border border-transparent hover:border-slate-700 focus:border-cyan-400 bg-transparent px-2 py-1 text-xs font-semibold text-white outline-none"
                            />
                            <span className="px-2 text-[10px] text-slate-500">{svc.category}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="relative">
                              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">₹</span>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={svc.defaultCharge}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setServicesList((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, defaultCharge: val } : item))
                                  );
                                }}
                                className="w-24 rounded-lg border border-slate-700 bg-slate-900 pl-6 pr-2 py-1 text-xs font-mono font-bold text-cyan-300 text-right outline-none focus:border-cyan-400"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = servicesList.filter((item) => item.id !== svc.id);
                                setServicesList(updated);
                                saveServiceChargesMaster(updated);
                              }}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/15 hover:text-red-400 transition cursor-pointer"
                              title="Delete service"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: FRONT DESK PLUGINS */}
              {settingsTab === "plugins" && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-800 bg-[#080e1b] p-4">
                    <h4 className="text-sm font-bold text-white">Front Desk & Staff Portal Modules</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Enable or disable individual Front Desk modules as plugins. Disabled modules are hidden from the Staff Portal navigation and quick actions.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        key: "queueTokens" as const,
                        title: "Queue Tokens",
                        description: "Sequential walk-in token issuance, priority queue, and counter calling on Front Desk.",
                      },
                      {
                        key: "receptionIntake" as const,
                        title: "Reception Intake",
                        description: "Front-desk citizen walk-in intake workspace and rapid registration flow.",
                      },
                      {
                        key: "citizenRequests" as const,
                        title: "Citizen Requests",
                        description: "Service request tracking, status workflow, and citizen lookup.",
                      },
                    ].map((item) => {
                      const enabled = plugins[item.key];
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#080e1b] p-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{item.title}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                                  enabled
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                    : "border-slate-700 bg-slate-800 text-slate-400"
                                }`}
                              >
                                {enabled ? "Enabled" : "Disabled"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">{item.description}</p>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            onClick={() => {
                              const updated = { ...plugins, [item.key]: !enabled };
                              setPlugins(updated);
                              saveFrontDeskPlugins(updated);
                            }}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                              enabled ? "bg-cyan-400" : "bg-slate-700"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                                enabled ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* LOCKOUT PAYWALL GUARD OVERLAY (Only when manually suspended/locked by Super Admin) */}
      {subState && (subState.is_locked || subState.status === "suspended") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 dark:bg-black/80 p-2 sm:p-4 backdrop-blur-sm font-sans">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden">
            {/* Top Status Header */}
            <div className="border-b border-slate-200 dark:border-zinc-800 px-6 py-5 flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-500/20">
                <Lock size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100 tracking-tight">
                  {subState.status === "suspended" ? "Account Suspended" : "Subscription Expired"}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  {subState.lock_reason ||
                    `The trial period for ${shopName || "your center"} has ended. Renew below to restore access.`}
                </p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Segmented Plan Selector */}
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800/80 p-1 border border-slate-200/80 dark:border-zinc-700/60">
                <button
                  type="button"
                  onClick={() => setSelectedPlan("starter")}
                  className={`py-2 px-2 rounded-lg text-center transition cursor-pointer ${
                    selectedPlan === "starter"
                      ? "bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 shadow-xs border border-slate-200/70 dark:border-zinc-700"
                      : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <div className="text-[11px] font-medium">Starter</div>
                  <div className="font-mono text-xs font-semibold">₹{starterPrice}/mo</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlan("pro")}
                  className={`py-2 px-2 rounded-lg text-center transition cursor-pointer ${
                    selectedPlan === "pro"
                      ? "bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 shadow-xs border border-slate-200/70 dark:border-zinc-700"
                      : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <div className="text-[11px] font-medium">Pro Hub</div>
                  <div className="font-mono text-xs font-semibold">₹{proPrice}/mo</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlan("yearly")}
                  className={`py-2 px-2 rounded-lg text-center transition cursor-pointer ${
                    selectedPlan === "yearly"
                      ? "bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 shadow-xs border border-slate-200/70 dark:border-zinc-700"
                      : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <div className="text-[11px] font-medium">Annual</div>
                  <div className="font-mono text-xs font-semibold">₹{proYearlyPrice}/yr</div>
                </button>
              </div>

              {/* Clean UPI Payment Card */}
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-4 flex items-center gap-4">
                <div className="shrink-0 p-1.5 rounded-lg bg-white border border-slate-200">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(
                      generateUpiUri({
                        upiId: superConfig.upi_id,
                        payeeName: superConfig.payee_name,
                        amount: currentPlanAmount,
                        note: `DenBooks ${selectedPlan === "starter" ? "Starter" : selectedPlan === "pro" ? "Pro Hub" : "Annual Pro"} - ${shopName}`,
                      })
                    )}`}
                    alt="UPI QR Code"
                    className="h-24 w-24 object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-zinc-400">Payee</span>
                    <span className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                      {(superConfig.payee_name || "DenBooks").replace(/\s*360\b/g, "")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-zinc-400">Amount</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-zinc-100">
                      ₹{currentPlanAmount}
                    </span>
                  </div>
                  <div className="pt-1.5 border-t border-slate-200 dark:border-zinc-800">
                    <span className="block text-[10px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
                      UPI ID
                    </span>
                    <div className="flex items-center gap-1.5">
                      <code className="flex-1 truncate rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1 text-[11px] font-mono text-slate-800 dark:text-zinc-200 select-all">
                        {superConfig.upi_id}
                      </code>
                      <button
                        type="button"
                        onClick={copyUpiId}
                        className="shrink-0 rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-1.5 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                        title="Copy UPI ID"
                      >
                        {copiedUpi ? <Check size={13} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* UTR Submission Form */}
              <form onSubmit={handleUtrSubmit} className="space-y-2.5">
                <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                  Payment Reference (12-digit UTR)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                    placeholder="e.g. 423819204512"
                    className="flex-1 font-mono rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:border-slate-500 dark:focus:border-zinc-500 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingUtr}
                    className="shrink-0 rounded-lg bg-slate-900 dark:bg-zinc-100 px-4 py-2 text-xs font-semibold text-white dark:text-zinc-900 hover:bg-slate-800 dark:hover:bg-white transition cursor-pointer disabled:opacity-50"
                  >
                    {submittingUtr ? "Sending..." : "Submit UTR"}
                  </button>
                </div>
              </form>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center gap-2">
                <a
                  href={`https://wa.me/${superConfig.whatsapp_number.replace("+", "").replace(/\s+/g, "")}?text=${encodeURIComponent(
                    [
                      `*DenBooks - Unlock & Renewal Request*`,
                      ``,
                      `Center: ${shopName}`,
                      `Owner: ${ownerName}`,
                      `Phone: ${phone || "Not set"}`,
                      `Plan: ${selectedPlan === "starter" ? "Starter (₹" + starterPrice + "/mo)" : selectedPlan === "pro" ? "Pro Hub (₹" + proPrice + "/mo)" : "Annual (₹" + proYearlyPrice + "/yr)"}`,
                      `UTR: ${utrInput.trim() || "Payment Done"}`,
                    ].join("\n")
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/60 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition"
                >
                  <MessageSquare size={13} className="text-emerald-600 dark:text-emerald-400" />
                  <span>Contact Support</span>
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    triggerGlobalLoader("Signing out...");
                    try {
                      await supabase.auth.signOut({ scope: "local" });
                      await fetch("/api/staff/logout", { method: "POST" });
                    } catch {}
                    if (typeof document !== "undefined") {
                      clearTenantCache();
                      window.location.href = "/login";
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/60 px-4 py-2 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition cursor-pointer"
                >
                  <LogOut size={13} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* HELP & SUPPORT MODAL (Contact Options Inside Dashboard) */}
      {showSupportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowSupportModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="keep-gradient flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b3ff5] to-[#2f6bff] text-white keep-white shadow-md">
                  <MessageSquare size={18} className="text-white keep-white" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                    Help &amp; Support
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reach the DenBooks team directly
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-indigo-950 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                aria-label="Close support modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5">
              {/* WhatsApp Contact */}
              <a
                href={
                  superConfig.whatsapp_number
                    ? `https://wa.me/${superConfig.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent(
                        `Hello DenBooks Support, I need help with my center (${shopName || "My Center"}).`
                      )}`
                    : `https://wa.me/?text=${encodeURIComponent(
                        `Hello DenBooks Support, I need help with my center (${shopName || "My Center"}).`
                      )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3.5 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white keep-white">
                    <Phone size={16} className="text-white keep-white" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">WhatsApp Support</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      {superConfig.whatsapp_number || "Chat with our team"}
                    </p>
                  </div>
                </div>
                <ExternalLink size={15} className="shrink-0 text-emerald-700 dark:text-emerald-300" />
              </a>

              {/* Email Contact */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/40 px-4 py-3.5">
                <a
                  href={`mailto:${superConfig.support_email || "support@denbooks.in"}?subject=${encodeURIComponent(
                    `DenBooks Support — ${shopName || "Center"}`
                  )}`}
                  className="flex items-center gap-3 min-w-0"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white keep-white">
                    <MessageSquare size={16} className="text-white keep-white" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Email Support</p>
                    <p className="text-xs text-indigo-700 dark:text-indigo-300 truncate">
                      {superConfig.support_email || "support@denbooks.in"}
                    </p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(superConfig.support_email || "support@denbooks.in");
                    setCopiedSupportEmail(true);
                    setTimeout(() => setCopiedSupportEmail(false), 2000);
                  }}
                  className="shrink-0 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-indigo-950 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 transition cursor-pointer"
                >
                  {copiedSupportEmail ? "Copied!" : "Copy"}
                </button>
              </div>

              {/* Setup Guide / FAQ (opens in new tab) */}
              <a
                href="/faq"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-indigo-900/60 bg-slate-50 dark:bg-indigo-950/30 px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-300 transition"
              >
                <span>Open Setup Guide &amp; FAQ</span>
                <ExternalLink size={14} className="text-slate-400" />
              </a>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-indigo-950/50 border border-slate-200/80 dark:border-indigo-900/50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:text-slate-300">
              Center: <strong className="text-slate-900 dark:text-white">{shopName || "DenBooks"}</strong>
              {phone && <> · Ph: <span className="font-mono">{phone}</span></>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
