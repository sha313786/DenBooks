import { supabase } from "@/lib/supabase";
import { getActiveBranchIdSync } from "./branch.service";

export function matchesActiveBranch(
  rowBranchId?: string | null,
  activeBranchId: string = "all"
): boolean {
  if (!activeBranchId || activeBranchId === "all") return true;
  if (activeBranchId.startsWith("br-main-")) {
    return !rowBranchId || rowBranchId === activeBranchId;
  }
  return rowBranchId === activeBranchId;
}
import { getScopedStorageKey, isStaffPortalClient, resolveCurrentTenantId } from "@/lib/services/tenant";

export type TransactionType = "income" | "expense" | "portal_topup";
export type PaymentMethod = "Cash" | "UPI" | "Bank Transfer";

export type AccountCategory =
  | "Counter Sale"
  | "Service Request"
  | "Govt Fee Pass-through"
  | "Paper & Stationery"
  | "Ink & Toner"
  | "Shop Electricity"
  | "Internet & WiFi"
  | "Shop Rent"
  | "Refreshments & Tea"
  | "Portal Wallet Topup"
  | "Hardware & Maintenance"
  | "Staff & Wages"
  | "Debt Repayment"
  | "Owner Withdrawal"
  | "Other Income"
  | "Other Expense";

export function isNonExpenseCashOut(tx: { category?: string; reference_id?: string | null }): boolean {
  return (
    tx.category === "Debt Repayment" ||
    tx.category === "Owner Withdrawal" ||
    Boolean(tx.reference_id && tx.reference_id.startsWith("NONEXP-"))
  );
}

export function isOpeningOverrideTx(tx: { reference_id?: string | null }): boolean {
  return tx.reference_id === "OPENING-OVERRIDE";
}

export interface CitizenInvoiceItem {
  id: string;
  service_name: string;
  wallet_id?: string;
  wallet_name?: string;
  online_payment: number; // pass-through portal/govt fee
  charges: number;        // shop service charge / profit
  total: number;          // online_payment + charges
}

export interface PaymentSplit {
  cash: number;
  upi: number;
  credit: number;
}

/**
 * Client-Side PII Data Sanitizer:
 * Masks 12-digit Aadhaar patterns (e.g. 1234 5678 9012 or 123456789012) into XXXX-XXXX-9012
 * and PAN card numbers (5 letters + 4 digits + 1 letter) into XXXXX1234X
 * before persisting to local storage, daybook database, or thermal receipts.
 */
export function sanitizeSensitivePii(text?: string): string {
  if (!text) return "";
  let sanitized = text;

  // Mask 12-digit Aadhaar (with optional spaces or dashes)
  sanitized = sanitized.replace(/\b(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})\b/g, (_match, _p1, _p2, p3) => {
    return `XXXX-XXXX-${p3}`;
  });

  // Mask PAN: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F -> XXXXX1234F)
  sanitized = sanitized.replace(/\b([A-Z]{5})(\d{4})([A-Z]{1})\b/gi, (_match, _letters, digits, last) => {
    return `XXXXX${digits}${last.toUpperCase()}`;
  });

  return sanitized;
}

export type AccountTransaction = {
  id: string;
  transaction_date: string; // YYYY-MM-DD
  created_at: string;
  type: TransactionType;
  category: AccountCategory;
  title: string;
  description?: string;
  amount: number; // Total amount in rupees
  govt_fee?: number; // Official fee passed through
  service_charge?: number; // Shop processing revenue
  payment_method: PaymentMethod;
  reference_id?: string; // REQ-ID or Bill #
  customer_name?: string;
  customer_phone?: string;
  is_settled: boolean; // true = paid, false = credit/due
  wallet_name?: string;
  employee_id?: string;
  employee_name?: string;
  items?: CitizenInvoiceItem[];
  payment_split?: PaymentSplit;
  invoice_number?: string;
  branch_id?: string | null;
};

export function getNextInvoiceNumber(centerCode: string = ""): string {
  if (typeof window === "undefined") {
    const code = centerCode.trim().toUpperCase();
    return code ? `INV/${code}/${Math.floor(1000 + Math.random() * 9000)}` : `INV/${Math.floor(1000 + Math.random() * 9000)}`;
  }
  try {
    const raw = localStorage.getItem("denbooks_invoice_sequence");
    let seq = raw ? parseInt(raw, 10) : 6728;
    if (isNaN(seq) || seq < 1) seq = 6728;
    seq += 1;
    localStorage.setItem("denbooks_invoice_sequence", seq.toString());
    const cleanCode = (centerCode || "").trim().toUpperCase();
    return cleanCode ? `INV/${cleanCode}/${seq}` : `INV/${seq}`;
  } catch (e) {
    const code = centerCode.trim().toUpperCase();
    return code ? `INV/${code}/${Math.floor(1000 + Math.random() * 9000)}` : `INV/${Math.floor(1000 + Math.random() * 9000)}`;
  }
}

export function peekNextInvoiceNumber(centerCode: string = ""): string {
  if (typeof window === "undefined") {
    const code = centerCode.trim().toUpperCase();
    return code ? `INV/${code}/6729` : `INV/6729`;
  }
  try {
    const raw = localStorage.getItem("denbooks_invoice_sequence");
    let seq = raw ? parseInt(raw, 10) : 6728;
    if (isNaN(seq) || seq < 1) seq = 6728;
    const cleanCode = (centerCode || "").trim().toUpperCase();
    return cleanCode ? `INV/${cleanCode}/${seq + 1}` : `INV/${seq + 1}`;
  } catch (e) {
    const code = centerCode.trim().toUpperCase();
    return code ? `INV/${code}/6729` : `INV/6729`;
  }
}

export type PortalWallet = {
  id: string;
  name: string;
  category: "Govt Portal" | "Utility" | "Banking / AEPS" | "Banking" | "Other";
  balance: number;
  min_alert_balance: number;
  last_topup_date?: string;
  last_topup_amount?: number;
  branch_id?: string | null;
};

export type CounterProduct = {
  id: string;
  name: string;
  rate: number;
  unit: string;
  category: "print" | "photo" | "card" | "service";
};

export const DEFAULT_COUNTER_PRODUCTS: CounterProduct[] = [
  { id: "p1", name: "B&W Xerox / Print (Single)", rate: 3, unit: "page", category: "print" },
  { id: "p2", name: "B&W Xerox / Print (Back-to-Back)", rate: 5, unit: "sheet", category: "print" },
  { id: "p3", name: "Color Printout (A4)", rate: 10, unit: "page", category: "print" },
  { id: "p4", name: "Passport Photos (8 copies sheet)", rate: 60, unit: "set", category: "photo" },
  { id: "p5", name: "PVC Smart ID Card (Aadhaar/Voter)", rate: 70, unit: "card", category: "card" },
  { id: "p6", name: "A4 Certificate Lamination", rate: 25, unit: "sheet", category: "service" },
  { id: "p7", name: "ID Card Lamination (Small)", rate: 15, unit: "card", category: "service" },
  { id: "p8", name: "Spiral Document Binding", rate: 45, unit: "book", category: "service" },
  { id: "p9", name: "Document Scan & Email/WhatsApp", rate: 20, unit: "doc", category: "service" },
  { id: "p10", name: "Biodata / Job Resume Typing", rate: 50, unit: "page", category: "service" },
];

export type ServiceChargeItem = {
  id: string;
  serviceName: string;
  defaultCharge: number;
  category: string;
};

export const DEFAULT_SERVICE_CHARGES: ServiceChargeItem[] = [
  { id: "sc-1", serviceName: "Passport Seva Online", defaultCharge: 250, category: "Govt Portals" },
  { id: "sc-2", serviceName: "New PAN Card / Correction", defaultCharge: 150, category: "Govt Portals" },
  { id: "sc-3", serviceName: "Village Land Tax Online Payment", defaultCharge: 50, category: "Govt Portals" },
  { id: "sc-4", serviceName: "KSEB / Water Bill Payment", defaultCharge: 40, category: "Utility Bills" },
  { id: "sc-5", serviceName: "Income / Caste Certificate (e-District)", defaultCharge: 80, category: "e-District" },
  { id: "sc-6", serviceName: "Driving License / Learner Slot Booking", defaultCharge: 200, category: "Transport RTO" },
  { id: "sc-7", serviceName: "Voter ID Card Online Registration", defaultCharge: 70, category: "Election Commission" },
  { id: "sc-8", serviceName: "Employment Exchange Renewal", defaultCharge: 50, category: "Govt Portals" },
  { id: "sc-9", serviceName: "PSC / SSC / Govt Exam Application", defaultCharge: 120, category: "Exam Portals" },
  { id: "sc-10", serviceName: "Photocopy / Xerox & Scanning", defaultCharge: 20, category: "Office Services" },
  { id: "sc-11", serviceName: "Building Tax Online Payment", defaultCharge: 50, category: "Govt Portals" },
  { id: "sc-12", serviceName: "National / State Scholarship", defaultCharge: 60, category: "Student Services" },
  { id: "sc-13", serviceName: "Birth / Death / Marriage Certificate", defaultCharge: 60, category: "e-District" },
  { id: "sc-14", serviceName: "Motor Vehicle e-Challan / Tax", defaultCharge: 50, category: "Transport RTO" },
  { id: "sc-15", serviceName: "Aadhaar Update & Verification", defaultCharge: 70, category: "Citizen Services" },
  { id: "sc-16", serviceName: "Jeevan Pramaan Life Certificate", defaultCharge: 50, category: "Citizen Services" },
  { id: "sc-17", serviceName: "Ration Card Amendment", defaultCharge: 60, category: "Civil Supplies" },
  { id: "sc-18", serviceName: "Land Tax / Thandapper (Revenue Portal)", defaultCharge: 50, category: "Govt Portals" },
  { id: "sc-19", serviceName: "CMDRF / Welfare Fund Application", defaultCharge: 50, category: "Govt Portals" },
  { id: "sc-20", serviceName: "General Citizen Service", defaultCharge: 50, category: "Citizen Services" },
];

const STORAGE_KEY_PRODUCTS = "dd_accounts_products_v1";
const STORAGE_KEY_SERVICE_CHARGES = "dd_accounts_service_charges_v1";

let memoryProducts: CounterProduct[] = [...DEFAULT_COUNTER_PRODUCTS];
let memoryServiceCharges: ServiceChargeItem[] = [...DEFAULT_SERVICE_CHARGES];

export function getCounterProducts(): CounterProduct[] {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryProducts = parsed;
        }
      }
    } catch {}
  }
  return memoryProducts;
}

export function saveCounterProducts(products: CounterProduct[]): void {
  memoryProducts = products;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    } catch {}
  }
}

export function updateCounterProductRate(id: string, newRate: number): CounterProduct[] {
  const updated = getCounterProducts().map((p) =>
    p.id === id ? { ...p, rate: Math.max(0, newRate) } : p
  );
  saveCounterProducts(updated);
  return updated;
}

export function addCounterProduct(product: Omit<CounterProduct, "id">): CounterProduct[] {
  const newProd: CounterProduct = {
    ...product,
    id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
  };
  const list = [...getCounterProducts(), newProd];
  saveCounterProducts(list);
  return list;
}

export function deleteCounterProduct(id: string): CounterProduct[] {
  const list = getCounterProducts().filter((p) => p.id !== id);
  saveCounterProducts(list);
  return list;
}

export function getServiceChargesMaster(): ServiceChargeItem[] {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SERVICE_CHARGES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((p: any) => p.id));
          const existingNames = new Set(parsed.map((p: any) => (p.serviceName || "").toLowerCase().trim()));
          const missing = DEFAULT_SERVICE_CHARGES.filter(
            (d) => !existingIds.has(d.id) && !existingNames.has(d.serviceName.toLowerCase().trim())
          );
          memoryServiceCharges = [...parsed, ...missing];
        }
      }
    } catch {}
  }
  return memoryServiceCharges;
}

export function saveServiceChargesMaster(items: ServiceChargeItem[]): void {
  memoryServiceCharges = items;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_SERVICE_CHARGES, JSON.stringify(items));
    } catch {}
  }
}

export function updateServiceCharge(id: string, newCharge: number): ServiceChargeItem[] {
  const updated = getServiceChargesMaster().map((sc) =>
    sc.id === id ? { ...sc, defaultCharge: Math.max(0, newCharge) } : sc
  );
  saveServiceChargesMaster(updated);
  return updated;
}

export function addServiceCharge(item: Omit<ServiceChargeItem, "id">): ServiceChargeItem[] {
  const newItem: ServiceChargeItem = {
    ...item,
    id: `sc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
  };
  const list = [...getServiceChargesMaster(), newItem];
  saveServiceChargesMaster(list);
  return list;
}

export function deleteServiceCharge(id: string): ServiceChargeItem[] {
  const list = getServiceChargesMaster().filter((sc) => sc.id !== id);
  saveServiceChargesMaster(list);
  return list;
}

export const INITIAL_PORTAL_WALLETS: PortalWallet[] = [
  {
    id: "w-edistrict",
    name: "e-District Citizen Portal",
    category: "Govt Portal",
    balance: 0,
    min_alert_balance: 1000,
  },
  {
    id: "w-csc",
    name: "CSC Digital Seva Wallet",
    category: "Govt Portal",
    balance: 0,
    min_alert_balance: 1500,
  },
  {
    id: "w-bank",
    name: "Bank",
    category: "Banking",
    balance: 0,
    min_alert_balance: 1000,
  },
  {
    id: "w-other",
    name: "Other",
    category: "Other",
    balance: 0,
    min_alert_balance: 500,
  },
];

// Helper to get local date in YYYY-MM-DD (immune to UTC midnight off-by-one errors)
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Clean start: all transactions initialize to empty
let memoryTransactions: AccountTransaction[] = [];
let memoryWallets: PortalWallet[] = INITIAL_PORTAL_WALLETS.map((w) => ({ ...w, balance: 0 }));

// LocalStorage persistence for browser sessions (v2 starts with 0 balances)
const STORAGE_KEY_TX = "dd_accounts_transactions_v2";
const STORAGE_KEY_WALLETS = "dd_accounts_wallets_v2";

function notifyWalletsChanged() {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new Event("denbooks:wallets-changed"));
    } catch {}
  }
}

// 1. Reset ONLY Portal & Bank Wallets to ₹0 for the current tenant (preserves daybook services & invoices!)
export async function resetPortalWalletsToZero(): Promise<PortalWallet[]> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  memoryWallets = memoryWallets.map((w) => ({
    ...w,
    balance: 0,
    last_topup_amount: 0,
    last_topup_date: undefined,
  }));
  saveToStorage(tenantId);

  // Persist directly to Supabase scoped strictly to this tenant
  try {
    if (tenantId) {
      await supabase
        .from("portal_wallets")
        .update({ balance: 0, last_topup_amount: 0, last_topup_date: null })
        .eq("tenant_id", tenantId);
    } else {
      for (const w of memoryWallets) {
        await supabase
          .from("portal_wallets")
          .update({ balance: 0, last_topup_amount: 0, last_topup_date: null })
          .eq("id", w.id);
      }
    }
  } catch (err) {
    console.error("Supabase resetPortalWallets error:", err);
  }

  return [...memoryWallets];
}

// 2. Reset ONLY Daybook Transactions for the current tenant (preserves portal wallets!)
export async function resetDaybookTransactions(dateFilter?: string): Promise<AccountTransaction[]> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  if (dateFilter) {
    memoryTransactions = memoryTransactions.filter((tx) => tx.transaction_date !== dateFilter);
  } else {
    memoryTransactions = [];
  }

  saveToStorage(tenantId);

  // Delete directly from Supabase scoped strictly to this tenant
  try {
    if (tenantId) {
      let query = supabase.from("account_transactions").delete().eq("tenant_id", tenantId);
      if (dateFilter) {
        query = query.eq("transaction_date", dateFilter);
      }
      await query;
    }
  } catch (err) {
    console.error("Supabase resetDaybook error:", err);
  }

  return [...memoryTransactions];
}

// 3. Complete Reset: Reset both Wallets to ₹0 AND clear Daybook Transactions
export async function resetAllBalancesToZero(): Promise<{
  transactions: AccountTransaction[];
  wallets: PortalWallet[];
}> {
  const [clearedWallets, clearedTx] = await Promise.all([
    resetPortalWalletsToZero(),
    resetDaybookTransactions(),
  ]);
  return { transactions: clearedTx, wallets: clearedWallets };
}

function loadFromStorage(tenantId?: string | null) {
  if (typeof window === "undefined") return;
  try {
    // Purge old v1 & unscoped v2 keys so accounts never leak via shared localStorage
    localStorage.removeItem("dd_accounts_transactions_v1");
    localStorage.removeItem("dd_accounts_wallets_v1");
    localStorage.removeItem(STORAGE_KEY_TX);
    localStorage.removeItem(STORAGE_KEY_WALLETS);

    const tid = tenantId ?? getScopedStorageKey("", tenantId).replace(/^_/, "");
    if (!tenantId && !localStorage.getItem("denbooks_current_tenant")) {
      memoryTransactions = [];
      memoryWallets = INITIAL_PORTAL_WALLETS.map((w) => ({ ...w, balance: 0 }));
      return;
    }

    const txKey = getScopedStorageKey(STORAGE_KEY_TX, tenantId);
    const walletKey = getScopedStorageKey(STORAGE_KEY_WALLETS, tenantId);

    const rawTx = localStorage.getItem(txKey);
    if (rawTx) {
      const parsed = JSON.parse(rawTx);
      if (Array.isArray(parsed)) {
        memoryTransactions = parsed;
      }
    } else {
      memoryTransactions = [];
      localStorage.setItem(txKey, JSON.stringify([]));
    }
    const rawWallets = localStorage.getItem(walletKey);
    if (rawWallets) {
      const parsed = JSON.parse(rawWallets);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Automatically migrate any legacy kseb or sarathi to Bank and Other
        const mapped = parsed.map((w: any) => {
          if (w.id === "w-kseb" || w.name?.includes("KSEB")) {
            return {
              ...w,
              id: "w-bank",
              name: "Bank",
              category: "Banking",
              min_alert_balance: 1000,
            };
          }
          if (w.id === "w-sarathi" || w.name?.includes("Sarathi")) {
            return {
              ...w,
              id: "w-other",
              name: "Other",
              category: "Other",
              min_alert_balance: 500,
            };
          }
          return w;
        });

        memoryWallets = mapped;
        localStorage.setItem(walletKey, JSON.stringify(memoryWallets));
      } else {
        memoryWallets = [];
        localStorage.setItem(walletKey, JSON.stringify([]));
      }
    } else {
      memoryWallets = [];
      localStorage.setItem(walletKey, JSON.stringify([]));
    }
  } catch (e) {
    console.warn("Storage load warning:", e);
  }
}

function saveToStorage(tenantId?: string | null) {
  if (typeof window === "undefined") return;
  try {
    const txKey = getScopedStorageKey(STORAGE_KEY_TX, tenantId);
    const walletKey = getScopedStorageKey(STORAGE_KEY_WALLETS, tenantId);
    if (txKey === STORAGE_KEY_TX || walletKey === STORAGE_KEY_WALLETS) return;
    localStorage.setItem(txKey, JSON.stringify(memoryTransactions));
    localStorage.setItem(walletKey, JSON.stringify(memoryWallets));
  } catch (e) {
    console.warn("Storage save warning:", e);
  }
}

export type TransactionFilters = {
  date?: string;
  type?: TransactionType | "all";
  paymentMethod?: PaymentMethod | "all";
  isSettled?: boolean;
  employeeId?: string;
};

// Fetch all transactions with optional date and employee filter
export async function getAccountTransactions(filters?: TransactionFilters): Promise<AccountTransaction[]> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);

  try {
    if (isStaffPortalClient()) {
      const params = new URLSearchParams();
      if (filters?.date) params.set("date", filters.date);
      if (filters?.employeeId && filters.employeeId !== "all") params.set("employeeId", filters.employeeId);
      const res = await fetch(`/api/staff/transactions?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.transactions)) {
          let staffResults = json.transactions as AccountTransaction[];
          if (filters?.type && filters.type !== "all") {
            staffResults = staffResults.filter((tx) => tx.type === filters.type);
          }
          if (filters?.paymentMethod && filters.paymentMethod !== "all") {
            staffResults = staffResults.filter((tx) => {
              if (tx.payment_split) {
                if (filters.paymentMethod === "Cash") return Number(tx.payment_split.cash) > 0;
                if (filters.paymentMethod === "UPI" || filters.paymentMethod === "Bank Transfer") {
                  return Number(tx.payment_split.upi) > 0;
                }
              }
              return tx.payment_method === filters.paymentMethod;
            });
          }
          if (filters?.isSettled !== undefined) {
            staffResults = staffResults.filter((tx) => tx.is_settled === filters.isSettled);
          }
          return staffResults;
        }
      }
    }

    let query = supabase.from("account_transactions").select("*").order("created_at", { ascending: false });

    if (tenantId) {
      query = query.eq("tenant_id", tenantId);
    }

    if (filters?.date) {
      query = query.eq("transaction_date", filters.date);
    }
    if (filters?.type && filters.type !== "all") {
      query = query.eq("type", filters.type);
    }
    if (filters?.paymentMethod && filters.paymentMethod !== "all") {
      query = query.eq("payment_method", filters.paymentMethod);
    }
    if (filters?.isSettled !== undefined) {
      query = query.eq("is_settled", filters.isSettled);
    }
    if (filters?.employeeId && filters.employeeId !== "all") {
      query = query.eq("employee_id", filters.employeeId);
    }

    // Cap unbounded reads to protect Supabase Free Tier egress
    if (!filters?.date) {
      query = query.limit(500);
    }

    const { data, error } = await query;
    if (error) {
      throw error;
    }

    if (data && data.length > 0) {
      // Deduplicate by ID — prevents double-entry from localStorage + Supabase having same record
      const seen = new Set<string>();
      const deduped = (data as AccountTransaction[]).filter((tx) => {
        if (seen.has(tx.id)) return false;
        seen.add(tx.id);
        return true;
      });
      if (!filters || (!filters.date && !filters.type && !filters.paymentMethod && filters.isSettled === undefined && !filters.employeeId)) {
        memoryTransactions = deduped;
        saveToStorage();
      }
      return deduped;
    }
  } catch (err) {
    // Graceful fallback to memory/localStorage
  }

  // Filter memory
  let results = [...memoryTransactions];
  if (filters?.date) {
    results = results.filter((tx) => tx.transaction_date === filters.date);
  }
  if (filters?.type && filters.type !== "all") {
    results = results.filter((tx) => tx.type === filters.type);
  }
  if (filters?.paymentMethod && filters.paymentMethod !== "all") {
    results = results.filter((tx) => tx.payment_method === filters.paymentMethod);
  }
  if (filters?.isSettled !== undefined) {
    results = results.filter((tx) => tx.is_settled === filters.isSettled);
  }
  if (filters?.employeeId && filters.employeeId !== "all") {
    results = results.filter((tx) => tx.employee_id === filters.employeeId);
  }

  return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

// Create a new transaction (Counter POS, Expense, or Manual Income)
export async function createAccountTransaction(
  payload: Omit<AccountTransaction, "id" | "created_at">
): Promise<AccountTransaction> {
  const numericAmount = Number(payload.amount);
  if (isNaN(numericAmount) || Math.abs(numericAmount) === 0) {
    throw new Error("Transaction amount cannot be zero (₹0). Transaction was not saved.");
  }

  // Credit (Khata / Udhar) transactions strictly require Customer Name & valid Mobile Phone for WhatsApp reminders
  if (payload.is_settled === false) {
    const custName = (payload.customer_name || "").trim();
    if (!custName || custName.toLowerCase() === "walk-in customer" || custName.toLowerCase() === "walk-in") {
      throw new Error("Customer name is required for Credit (Khata) transactions so account records and WhatsApp reminders can be managed.");
    }
    const cleanPhone = (payload.customer_phone || "").trim().replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      throw new Error("A valid 10-digit customer mobile phone number is required for Credit (Khata) transactions to enable WhatsApp payment reminders.");
    }
  }

  const newTx: AccountTransaction = {
    id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created_at: new Date().toISOString(),
    transaction_date: payload.transaction_date || getTodayDateString(),
    type: payload.type,
    category: payload.category,
    title: sanitizeSensitivePii(payload.title),
    description: sanitizeSensitivePii(payload.description || ""),
    amount: Number(payload.amount),
    govt_fee: payload.govt_fee ? Number(payload.govt_fee) : 0,
    service_charge: payload.service_charge ? Number(payload.service_charge) : 0,
    payment_method: payload.payment_method,
    reference_id: payload.reference_id || "",
    customer_name: sanitizeSensitivePii(payload.customer_name || ""),
    customer_phone: payload.customer_phone || "",
    is_settled: payload.is_settled ?? true,
    wallet_name: payload.wallet_name || "",
    employee_id: payload.employee_id || "",
    employee_name: payload.employee_name || "",
    items: payload.items
      ? payload.items.map((item) => ({
          ...item,
          service_name: sanitizeSensitivePii(item.service_name),
        }))
      : undefined,
    payment_split: payload.payment_split || undefined,
    invoice_number: payload.invoice_number || payload.reference_id || undefined,
  };

  let finalTx = newTx;
  let tenantId: string | null = await resolveCurrentTenantId();
  const activeBranchId = getActiveBranchIdSync(tenantId || undefined);
  const resolvedBranchId =
    payload.branch_id !== undefined
      ? payload.branch_id
      : activeBranchId && activeBranchId !== "all"
      ? activeBranchId
      : null;
  if (resolvedBranchId) {
    newTx.branch_id = resolvedBranchId;
  }

  try {
    if (isStaffPortalClient()) {
      const res = await fetch("/api/staff/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "insert", payload: newTx }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.transaction) {
          finalTx = json.transaction as AccountTransaction;
        }
      } else {
        console.error("Staff transaction API failed:", res.status, await res.text().catch(() => ""));
      }
    } else {
      const insertPayload = tenantId ? { ...newTx, tenant_id: tenantId } : newTx;
      const { data, error } = await supabase.from("account_transactions").insert(insertPayload).select().maybeSingle();
      if (error) {
        console.error("Supabase transaction insert failed:", error.message);
      } else if (data) {
        finalTx = data as AccountTransaction;
      }
    }
  } catch (err) {
    // Memory fallback
  }

  // Only add to memory if not already there (prevents double-entry on Supabase success)
  const alreadyExists = memoryTransactions.some((t) => t.id === finalTx.id);
  if (!alreadyExists) {
    memoryTransactions.unshift(finalTx);
  }
  saveToStorage(tenantId);
  return finalTx;
}

// Mark a customer credit / udhar transaction as settled (Paid)
export async function settleTransaction(
  id: string,
  paymentMethod: PaymentMethod = "Cash"
): Promise<AccountTransaction> {
  const index = memoryTransactions.findIndex((t) => t.id === id);
  let updatedSplit: PaymentSplit | null = null;
  if (index >= 0) {
    const tx = memoryTransactions[index];
    tx.is_settled = true;
    tx.payment_method = paymentMethod;
    // Update payment_split so calculateDaybookSummary counts the settled amount properly instead of keeping it as credit
    if (tx.payment_split) {
      const creditAmt = Number(tx.payment_split.credit) || 0;
      const cashAmt = Number(tx.payment_split.cash) || 0;
      const upiAmt = Number(tx.payment_split.upi) || 0;
      updatedSplit =
        paymentMethod === "Cash"
          ? { cash: cashAmt + creditAmt, upi: upiAmt, credit: 0 }
          : { cash: cashAmt, upi: upiAmt + creditAmt, credit: 0 };
      tx.payment_split = updatedSplit;
    }
    saveToStorage();
  }

  try {
    const dbPayload: Record<string, any> = {
      is_settled: true,
      payment_method: paymentMethod,
    };
    if (updatedSplit) {
      dbPayload.payment_split = updatedSplit;
    }
    await supabase.from("account_transactions").update(dbPayload).eq("id", id);
  } catch {}

  return memoryTransactions[index];
}

// Update an existing saved invoice / transaction
export async function updateAccountTransaction(
  id: string,
  updates: Partial<AccountTransaction>
): Promise<AccountTransaction> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  const index = memoryTransactions.findIndex((t) => t.id === id);
  const existing = index >= 0 ? memoryTransactions[index] : ({ id } as AccountTransaction);
  const updated: AccountTransaction = { ...existing, ...updates, id };

  if (index >= 0) {
    memoryTransactions[index] = updated;
  } else {
    memoryTransactions = [updated, ...memoryTransactions];
  }
  saveToStorage();

  const dbUpdates: Record<string, any> = {
    transaction_date: updated.transaction_date,
    category: updated.category,
    title: updated.title,
    description: updated.description || null,
    amount: updated.amount,
    govt_fee: updated.govt_fee || 0,
    service_charge: updated.service_charge || 0,
    payment_method: updated.payment_method,
    reference_id: updated.reference_id || null,
    customer_name: updated.customer_name || null,
    customer_phone: updated.customer_phone || null,
    is_settled: updated.is_settled,
    payment_split: updated.payment_split || null,
  };

  try {
    if (isStaffPortalClient()) {
      await fetch("/api/staff/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update", id, payload: dbUpdates }),
      });
      return updated;
    }
    await supabase.from("account_transactions").update(dbUpdates).eq("id", id);
  } catch {}

  return updated;
}

// Delete a transaction
export async function deleteAccountTransaction(id: string): Promise<void> {
  memoryTransactions = memoryTransactions.filter((t) => t.id !== id);
  saveToStorage();

  try {
    await supabase.from("account_transactions").delete().eq("id", id);
  } catch {}
}

// Fetch all portal wallets
export async function getPortalWallets(): Promise<PortalWallet[]> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  try {
    if (isStaffPortalClient()) {
      const res = await fetch(
        `/api/staff/wallets${tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : ""}`
      );
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.wallets) && json.wallets.length > 0) {
          memoryWallets = json.wallets as PortalWallet[];
          saveToStorage(tenantId);
          return memoryWallets;
        }
      }
    }

    let query = supabase.from("portal_wallets").select("*").order("name", { ascending: true });
    if (tenantId) {
      query = query.eq("tenant_id", tenantId);
    }
    const { data, error } = await query;
    if (!error && data) {
      if (data.length > 0) {
        // Map any legacy kseb or sarathi rows to Bank and Other
        const mapped = data.map((w: any) => {
          if (w.id === "w-kseb" || w.name?.includes("KSEB")) {
            return {
              ...w,
              id: "w-bank",
              name: "Bank",
              category: "Banking" as const,
              min_alert_balance: 1000,
            };
          }
          if (w.id === "w-sarathi" || w.name?.includes("Sarathi")) {
            return {
              ...w,
              id: "w-other",
              name: "Other",
              category: "Other" as const,
              min_alert_balance: 500,
            };
          }
          return w;
        });

        // Sync Supabase in the background if old rows were present
        if (data.some((w: any) => w.id === "w-kseb" || w.id === "w-sarathi")) {
          supabase.from("portal_wallets").delete().in("id", ["w-kseb", "w-sarathi"]).then(() => {
            supabase.from("portal_wallets").upsert([
              { id: "w-bank", name: "Bank", category: "Banking", balance: mapped.find((m: any) => m.id === "w-bank")?.balance || 0, min_alert_balance: 1000 },
              { id: "w-other", name: "Other", category: "Other", balance: mapped.find((m: any) => m.id === "w-other")?.balance || 0, min_alert_balance: 500 },
            ]).then();
          });
        }

        memoryWallets = mapped as PortalWallet[];
        saveToStorage(tenantId);
        return memoryWallets;
      } else {
        // New shops start with zero default wallets — owners add only the accounts they use
        memoryWallets = [];
        saveToStorage(tenantId);
        return memoryWallets;
      }
    }
    if (error && typeof window !== "undefined") {
      try {
        const res = await fetch("/api/staff/wallets", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json?.wallets) && json.wallets.length > 0) {
            memoryWallets = json.wallets as PortalWallet[];
            saveToStorage(tenantId);
            return memoryWallets;
          }
        }
      } catch {}
    }
  } catch (err) {
    console.warn("Supabase portal_wallets fetch warning:", err);
  }

  return memoryWallets;
}

// Top-up a portal wallet
export type TopupSource = "own" | "counter";

export async function topupPortalWallet(
  walletId: string,
  amount: number,
  paymentMethod: PaymentMethod = "UPI",
  source: TopupSource = "own"
): Promise<PortalWallet> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  const wallet = memoryWallets.find((w) => w.id === walletId);
  if (!wallet) throw new Error("Wallet not found");

  wallet.balance += amount;
  wallet.last_topup_date = new Date().toISOString();
  wallet.last_topup_amount = amount;

  const sourceLabel = source === "counter" ? "Counter Cash" : "Own Cash";
  const modeLabel = paymentMethod === "Cash" ? "Cash Deposit" : "UPI / Netbanking";

  // Record a portal top-up transaction in the daybook
  await createAccountTransaction({
    transaction_date: getTodayDateString(),
    type: "portal_topup",
    category: "Portal Wallet Topup",
    title: `${wallet.name} Top-up`,
    description: `Added ₹${amount} balance to ${wallet.name} • Source: ${sourceLabel} • Mode: ${modeLabel}`,
    amount: amount,
    govt_fee: amount,
    service_charge: 0,
    payment_method: paymentMethod,
    reference_id: source === "counter" ? "TOPUP-COUNTER" : "TOPUP-OWN",
    wallet_name: wallet.name,
    is_settled: true,
  });

  saveToStorage(tenantId);

  try {
    if (isStaffPortalClient()) {
      const res = await fetch("/api/staff/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletId,
          delta: amount,
          reason: "topup",
        }),
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (typeof json?.balance === "number") {
          wallet.balance = json.balance;
          saveToStorage(tenantId);
        }
      }
      notifyWalletsChanged();
      return wallet;
    }
    await supabase.from("portal_wallets").update({
      balance: wallet.balance,
      last_topup_date: wallet.last_topup_date,
      last_topup_amount: wallet.last_topup_amount,
    }).eq("id", walletId);
  } catch {}

  notifyWalletsChanged();
  return wallet;
}

export function findBankWallet(list: PortalWallet[]): PortalWallet | undefined {
  return (
    list.find((w) => w.name.toLowerCase().trim() === "bank") ||
    list.find((w) => w.name.toLowerCase().includes("bank")) ||
    list.find((w) => w.category === "Banking" || w.category === "Banking / AEPS")
  );
}

// Automatically credit incoming UPI / Bank deposit amount to the shop's Bank wallet (no extra daybook row)
export async function creditBankWallet(amount: number): Promise<PortalWallet | null> {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);

  let list = memoryWallets;
  if (list.length === 0) {
    list = await getPortalWallets();
  }
  const bankWallet = findBankWallet(list);
  if (!bankWallet) return null;

  bankWallet.balance = Number((bankWallet.balance + amount).toFixed(2));
  bankWallet.last_topup_date = new Date().toISOString();
  bankWallet.last_topup_amount = amount;
  saveToStorage(tenantId);

  try {
    if (isStaffPortalClient()) {
      const res = await fetch("/api/staff/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletId: bankWallet.id,
          delta: amount,
          reason: "bank_credit",
        }),
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (typeof json?.balance === "number") {
          bankWallet.balance = json.balance;
          saveToStorage(tenantId);
        }
      }
      notifyWalletsChanged();
      return bankWallet;
    }
    await supabase
      .from("portal_wallets")
      .update({
        balance: bankWallet.balance,
        last_topup_date: bankWallet.last_topup_date,
        last_topup_amount: bankWallet.last_topup_amount,
      })
      .eq("id", bankWallet.id);
  } catch (err) {
    console.warn("creditBankWallet sync warning:", err);
  }

  notifyWalletsChanged();
  return bankWallet;
}

// Deduct balance from a portal wallet (when a govt application is completed)
export async function deductPortalWallet(
  walletNameOrId: string,
  amount: number
): Promise<void> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  const wallet = memoryWallets.find((w) => w.id === walletNameOrId || w.name === walletNameOrId);
  if (wallet) {
    wallet.balance = Math.max(0, wallet.balance - amount);
    saveToStorage(tenantId);
    try {
      if (isStaffPortalClient()) {
        const res = await fetch("/api/staff/wallets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletId: wallet.id,
            delta: -Math.abs(amount),
            reason: "deduction",
          }),
        });
        if (res.ok) {
          const json = await res.json().catch(() => null);
          if (typeof json?.balance === "number") {
            wallet.balance = json.balance;
            saveToStorage(tenantId);
          }
        }
        notifyWalletsChanged();
        return;
      }
      await supabase.from("portal_wallets").update({ balance: wallet.balance }).eq("id", wallet.id);
    } catch {}
    notifyWalletsChanged();
  }
}

// Create a new bank/portal wallet account
export async function createPortalWallet(
  wallet: Omit<PortalWallet, "id">
): Promise<PortalWallet> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  const activeBranchId = getActiveBranchIdSync(tenantId || undefined);
  const resolvedBranchId =
    wallet.branch_id !== undefined
      ? wallet.branch_id
      : activeBranchId && activeBranchId !== "all"
      ? activeBranchId
      : null;
  const newWallet: PortalWallet = {
    ...wallet,
    id: `w-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ...(resolvedBranchId ? { branch_id: resolvedBranchId } : {}),
  };
  memoryWallets.push(newWallet);
  saveToStorage(tenantId);

  try {
    await supabase.from("portal_wallets").insert([
      {
        ...newWallet,
        ...(tenantId ? { tenant_id: tenantId } : {}),
      },
    ]);
  } catch (err) {
    console.warn("Supabase insert portal_wallets warning:", err);
  }

  return newWallet;
}

// Update a bank/portal wallet account
export async function updatePortalWallet(
  id: string,
  updates: Partial<Omit<PortalWallet, "id">>
): Promise<PortalWallet> {
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  const index = memoryWallets.findIndex((w) => w.id === id);
  if (index === -1) throw new Error("Wallet not found");

  memoryWallets[index] = {
    ...memoryWallets[index],
    ...updates,
  };
  saveToStorage(tenantId);

  try {
    await supabase.from("portal_wallets").update(updates).eq("id", id);
  } catch (err) {
    console.warn("Supabase update portal_wallets warning:", err);
  }

  return memoryWallets[index];
}

// Delete a bank/portal wallet account
export async function deletePortalWallet(id: string): Promise<void> {
  loadFromStorage();
  memoryWallets = memoryWallets.filter((w) => w.id !== id);
  saveToStorage();

  try {
    await supabase.from("portal_wallets").delete().eq("id", id);
  } catch (err) {
    console.warn("Supabase delete portal_wallets warning:", err);
  }
}

// Daybook Summary Statistics
export type DaybookSummary = {
  date: string;
  openingBalance: number; // Cumulative Cash In Drawer from prior days (stable all day)
  totalIncome: number; // Total collected (Govt fees + Shop fees + Counter)
  totalExpense: number; // Total shop expenses & cash taken
  totalGovtFees: number; // Money passed through to Govt
  realShopRevenue: number; // Shop processing + Counter Xerox (real gross income)
  netShopProfit: number; // Real Shop Revenue - Expenses
  cashInHand: number; // Opening Balance + Today's Cash In - Today's Cash Out/Taken
  upiReceived: number; // Bank / UPI receipts
  creditDue: number; // Unsettled customer credit
  transactionCount: number;
};

const STORAGE_KEY_OPENING_OVERRIDES = "dd_opening_balance_overrides_v1";

export function getOpeningBalanceOverride(date: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const key = getScopedStorageKey(STORAGE_KEY_OPENING_OVERRIDES);
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const map = JSON.parse(raw);
    const val = map?.[date];
    return typeof val === "number" && Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

export function setOpeningBalanceOverride(date: string, amount: number | null): void {
  if (typeof window === "undefined") return;
  try {
    const key = getScopedStorageKey(STORAGE_KEY_OPENING_OVERRIDES);
    const raw = localStorage.getItem(key);
    const map = raw ? JSON.parse(raw) : {};
    if (amount === null || !Number.isFinite(amount)) {
      delete map[date];
    } else {
      map[date] = Math.max(0, amount);
    }
    localStorage.setItem(key, JSON.stringify(map));
  } catch {}
}

export async function saveCloudOpeningOverride(
  date: string,
  amount: number | null
): Promise<AccountTransaction | null> {
  setOpeningBalanceOverride(date, amount);
  const tenantId = await resolveCurrentTenantId();
  loadFromStorage(tenantId);
  const id = `opening-override-${tenantId || "local"}-${date}`;

  // Remove existing override tx from memory
  memoryTransactions = memoryTransactions.filter(
    (t) => !(t.reference_id === "OPENING-OVERRIDE" && t.transaction_date === date)
  );

  if (amount === null || !Number.isFinite(amount)) {
    saveToStorage(tenantId);
    try {
      let delQuery = supabase
        .from("account_transactions")
        .delete()
        .eq("reference_id", "OPENING-OVERRIDE")
        .eq("transaction_date", date);
      if (tenantId) delQuery = delQuery.eq("tenant_id", tenantId);
      await delQuery;
    } catch {}
    notifyWalletsChanged();
    return null;
  }

  const safeAmt = Math.max(0, amount);
  const overrideTx: AccountTransaction = {
    id,
    created_at: new Date().toISOString(),
    transaction_date: date,
    type: "portal_topup",
    category: "Portal Wallet Topup",
    title: "Opening Balance Override",
    description: `Cloud-synced opening balance override for ${date}`,
    amount: safeAmt,
    govt_fee: 0,
    service_charge: 0,
    payment_method: "Cash",
    reference_id: "OPENING-OVERRIDE",
    is_settled: true,
  };

  memoryTransactions.unshift(overrideTx);
  saveToStorage(tenantId);

  try {
    const upsertRow = tenantId ? { ...overrideTx, tenant_id: tenantId } : overrideTx;
    await supabase.from("account_transactions").upsert(upsertRow, { onConflict: "id" });
  } catch {}

  notifyWalletsChanged();
  return overrideTx;
}

export async function reversePortalTopup(
  txId: string,
  walletNameOrId: string,
  amount: number
): Promise<void> {
  await deleteAccountTransaction(txId);
  await deductPortalWallet(walletNameOrId, amount);
  notifyWalletsChanged();
}

export function calculateDaybookSummary(
  transactions: AccountTransaction[],
  targetDate: string = getTodayDateString(),
  manualOpeningBalance?: number | null
): DaybookSummary {
  // 1. Opening Balance = explicit override > cloud OPENING-OVERRIDE for targetDate > day-by-day closing carry-forward
  let cloudOpeningOverride: number | null = null;
  const priorOverrides = new Map<string, number>();
  const priorDailyCash = new Map<string, { cashIn: number; cashOut: number }>();

  for (const tx of transactions) {
    if (!tx.transaction_date) continue;
    if (isOpeningOverrideTx(tx)) {
      if (tx.transaction_date === targetDate) {
        cloudOpeningOverride = Number(tx.amount);
      } else if (tx.transaction_date < targetDate) {
        priorOverrides.set(tx.transaction_date, Number(tx.amount));
      }
      continue;
    }
    if (tx.transaction_date >= targetDate) continue;

    let entry = priorDailyCash.get(tx.transaction_date);
    if (!entry) {
      entry = { cashIn: 0, cashOut: 0 };
      priorDailyCash.set(tx.transaction_date, entry);
    }
    if (tx.type === "income") {
      if (tx.payment_split) {
        entry.cashIn += Number(tx.payment_split.cash) || 0;
      } else if (tx.is_settled && tx.payment_method === "Cash") {
        entry.cashIn += Number(tx.amount) || 0;
      }
    } else if (tx.type === "expense" && tx.payment_method === "Cash") {
      entry.cashOut += Number(tx.amount) || 0;
    } else if (tx.type === "portal_topup" && tx.reference_id === "TOPUP-COUNTER") {
      entry.cashOut += Number(tx.amount) || 0;
    }
  }

  // Carry forward day by day so a negative day never wipes out later days' cash
  const priorDates = Array.from(new Set([...priorDailyCash.keys(), ...priorOverrides.keys()])).sort();
  let runningCash = 0;
  for (const d of priorDates) {
    if (priorOverrides.has(d)) {
      runningCash = Math.max(0, priorOverrides.get(d) || 0);
    }
    const dayFlow = priorDailyCash.get(d);
    if (dayFlow) {
      runningCash = Math.max(0, runningCash + dayFlow.cashIn - dayFlow.cashOut);
    }
  }
  const autoOpening = Math.max(0, runningCash);
  const resolvedOverride =
    typeof manualOpeningBalance === "number" && Number.isFinite(manualOpeningBalance)
      ? manualOpeningBalance
      : cloudOpeningOverride !== null && Number.isFinite(cloudOpeningOverride)
      ? cloudOpeningOverride
      : null;
  const openingBalance = resolvedOverride !== null ? Math.max(0, resolvedOverride) : autoOpening;

  // 2. Target Date transactions (exclude internal OPENING-OVERRIDE sync rows)
  const dateTx = transactions.filter(
    (t) => t.transaction_date === targetDate && !isOpeningOverrideTx(t)
  );

  let totalIncome = 0;
  let totalExpense = 0;
  let totalGovtFees = 0;
  let realShopRevenue = 0;
  let cashIn = 0;
  let cashOut = 0;
  let upiReceived = 0;
  let creditDue = 0;

  for (const tx of dateTx) {
    if (tx.type === "income") {
      if (tx.payment_split) {
        const c = Number(tx.payment_split.cash) || 0;
        const u = Number(tx.payment_split.upi) || 0;
        const k = Number(tx.payment_split.credit) || 0;
        cashIn += c;
        upiReceived += u;
        creditDue += k;
        if (c + u > 0) {
          totalIncome += c + u;
          totalGovtFees += tx.govt_fee || 0;
          const shopCharge =
            tx.service_charge !== undefined && tx.service_charge !== null
              ? tx.service_charge
              : tx.amount - (tx.govt_fee || 0);
          realShopRevenue += tx.is_settled ? shopCharge : Math.max(0, c + u - (tx.govt_fee || 0));
        }
      } else if (tx.is_settled) {
        totalIncome += tx.amount;
        totalGovtFees += tx.govt_fee || 0;
        const shopCharge =
          tx.service_charge !== undefined && tx.service_charge !== null
            ? tx.service_charge
            : tx.amount - (tx.govt_fee || 0);
        realShopRevenue += shopCharge;

        if (tx.payment_method === "Cash") {
          cashIn += tx.amount;
        } else if (tx.payment_method === "UPI" || tx.payment_method === "Bank Transfer") {
          upiReceived += tx.amount;
        }
      } else {
        // Customer Udhar / Credit
        creditDue += tx.amount;
      }
    } else if (tx.type === "expense") {
      if (!isNonExpenseCashOut(tx)) {
        totalExpense += tx.amount;
      }
      if (tx.payment_method === "Cash") {
        cashOut += tx.amount;
      }
    } else if (tx.type === "portal_topup" && tx.reference_id === "TOPUP-COUNTER") {
      cashOut += Number(tx.amount) || 0;
    }
  }

  const netShopProfit = realShopRevenue - totalExpense;
  const cashInHand = Math.max(0, openingBalance + cashIn - cashOut);

  return {
    date: targetDate,
    openingBalance,
    totalIncome,
    totalExpense,
    totalGovtFees,
    realShopRevenue,
    netShopProfit,
    cashInHand,
    upiReceived,
    creditDue,
    transactionCount: dateTx.length,
  };
}
