export type Theme = "dark" | "light";

export interface User {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  role: UserRole;
  tenant_id: string;
  created_at: string;
}

export type UserRole =
  | "Super Admin"
  | "Business Owner"
  | "Manager"
  | "Staff"
  | "Receptionist"
  | "Cashier";

export interface Tenant {
  id: string;
  shop_name: string;
  owner_name: string;
  owner_phone: string;
  owner_email?: string;
  state: string;
  center_code?: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  trial_ends_at: string;
  subscription_expires_at: string;
  is_locked: boolean;
  lock_reason?: string;
  last_payment_utr?: string;
  last_payment_date?: string;
  last_invoice_number?: string;
  created_at: string;
}

export type SubscriptionPlan = "trial" | "single" | "pro" | "multi";
export type SubscriptionStatus = "trial" | "active" | "expired" | "suspended";

export interface PlanDefinition {
  id: "single" | "pro" | "multi";
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  yearlyMonthlyEquiv: number;
  savingsText: string;
  isPopular?: boolean;
  features: string[];
}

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
  | "Other Income"
  | "Other Expense";

export interface CitizenInvoiceItem {
  id: string;
  service_name: string;
  wallet_id?: string;
  wallet_name?: string;
  online_payment: number;
  charges: number;
  total: number;
}

export interface PaymentSplit {
  cash: number;
  upi: number;
  credit: number;
}

export interface AccountTransaction {
  id: string;
  transaction_date: string;
  created_at: string;
  type: TransactionType;
  category: AccountCategory;
  title: string;
  description?: string;
  amount: number;
  govt_fee?: number;
  service_charge?: number;
  payment_method: PaymentMethod;
  reference_id?: string;
  customer_name?: string;
  customer_phone?: string;
  is_settled: boolean;
  wallet_name?: string;
  employee_id?: string;
  employee_name?: string;
  items?: CitizenInvoiceItem[];
  payment_split?: PaymentSplit;
  invoice_number?: string;
}

export interface PortalWallet {
  id: string;
  name: string;
  category: "Govt Portal" | "Utility" | "Banking / AEPS" | "Banking" | "Other";
  balance: number;
  min_alert_balance: number;
  last_topup_date?: string;
  last_topup_amount?: number;
}

export interface CounterProduct {
  id: string;
  name: string;
  rate: number;
  unit: string;
  category: "print" | "photo" | "card" | "service";
}

export interface ServiceChargeItem {
  id: string;
  serviceName: string;
  defaultCharge: number;
  category: string;
}

export interface QueueToken {
  id: string;
  token_number: string;
  customer_name: string;
  customer_phone?: string;
  service_requested: string;
  priority: QueuePriority;
  counter_assigned: string;
  status: QueueTokenStatus;
  notes?: string;
  employee_name: string;
  created_at: string;
  called_at?: string;
  completed_at?: string;
}

export type QueuePriority = "Normal" | "Priority" | "Senior Citizen";
export type QueueTokenStatus = "Waiting" | "Serving" | "Completed" | "Cancelled";

export interface StaffSession {
  employeeId: string;
  employeeName: string;
  phone: string;
  role: UserRole;
  loginTime: string;
  token: string;
  permissions: EmployeePermissions;
}

export interface EmployeePermissions {
  canCreateInvoice: boolean;     // Counter POS & Xerox
  canManageRequests: boolean;    // Citizen service request management
  canSettleCredit: boolean;      // Khata settlement
  canViewDaybookSummary: boolean;// Financial overview / Daybook
  canIssueTokens: boolean;       // Queue token issuance
  canRecordExpense: boolean;     // Petty shop expenses
  canManageStaff: boolean;       // Admin-level staff CRUD
  canViewFullProfit: boolean;    // Net profit visibility
  canReconcileDrawer: boolean;   // EOD shift drawer handover
}

export function getRolePermissions(role: UserRole): EmployeePermissions {
  const base: EmployeePermissions = {
    canCreateInvoice: true,
    canManageRequests: false,
    canSettleCredit: false,
    canViewDaybookSummary: false,
    canIssueTokens: false,
    canRecordExpense: false,
    canManageStaff: false,
    canViewFullProfit: false,
    canReconcileDrawer: false,
  };

  switch (role) {
    case "Super Admin":
      return {
        ...base,
        canManageRequests: true,
        canSettleCredit: true,
        canViewDaybookSummary: true,
        canIssueTokens: true,
        canRecordExpense: true,
        canManageStaff: true,
        canViewFullProfit: true,
        canReconcileDrawer: true,
      };
    case "Business Owner":
      return {
        ...base,
        canManageRequests: true,
        canSettleCredit: true,
        canViewDaybookSummary: true,
        canIssueTokens: true,
        canRecordExpense: true,
        canManageStaff: true,
        canViewFullProfit: true,
        canReconcileDrawer: true,
      };
    case "Manager":
      return {
        ...base,
        canManageRequests: true,
        canSettleCredit: true,
        canViewDaybookSummary: true,
        canIssueTokens: true,
        canRecordExpense: true,
        canViewFullProfit: false,
        canReconcileDrawer: true,
      };
    case "Receptionist":
      return {
        ...base,
        canCreateInvoice: false,
        canManageRequests: true,
        canIssueTokens: true,
      };
    case "Cashier":
      return {
        ...base,
        canSettleCredit: true,
        canReconcileDrawer: true,
      };
    case "Staff":
    default:
      return {
        ...base,
        canRecordExpense: true,
      };
  }
}

export function normalizeRole(role: string): UserRole {
  const legacyToNewRole: Record<string, UserRole> = {
    "Counter Staff": "Staff",
    "CSC Operator": "Staff",
    "Xerox & DTP Desk": "Staff",
    "Branch Supervisor": "Business Owner",
    "Receptionist": "Receptionist",
  };
  return legacyToNewRole[role] ?? "Staff";
}

export interface StaffAttendanceRecord {
  id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  punch_in_time?: string;
  punch_out_time?: string;
  total_hours?: number;
  status: "Present" | "Absent" | "Late" | "Half Day";
  shift_type?: "Morning" | "Evening" | "Night";
}

export interface AdminRequest {
  id: string;
  request_id: string;
  customer_id: string;
  service: string;
  contact_method: "WhatsApp" | "Phone" | "Email";
  description: string;
  status: RequestStatus;
  amount?: number | null;
  govt_fee?: number | null;
  service_charge?: number | null;
  payment_status?: "Paid" | "Unpaid" | null;
  created_at: string;
  updated_at: string;
  customers: AdminCustomer | null;
  employee_id?: string | null;
  employee_name?: string | null;
}

export interface AdminCustomer {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  created_at: string;
}

export type RequestStatus = "Pending" | "Processing" | "Completed" | "Rejected";

export interface PaymentSubmission {
  id: string;
  tenant_id: string;
  shop_name: string;
  owner_name: string;
  owner_phone: string;
  plan: SubscriptionPlan;
  amount: number;
  utr_number: string;
  status: "pending" | "approved" | "rejected";
  notes?: string;
  billing_cycle?: "monthly" | "annual";
  invoice_number?: string;
  created_at: string;
  approved_at?: string;
}

export interface SuperAdminConfig {
  upi_id: string;
  payee_name: string;
  company_name: string;
  company_address: string;
  support_email: string;
  gstin?: string;
  starter_monthly_price: number;
  starter_yearly_price: number;
  pro_monthly_price: number;
  pro_yearly_price: number;
  multi_monthly_price: number;
  multi_yearly_price: number;
  monthly_price: number;
  yearly_price: number;
  whatsapp_number: string;
  master_pin: string;
}

export interface DaybookSummary {
  date: string;
  totalIncome: number;
  totalExpense: number;
  totalGovtFees: number;
  realShopRevenue: number;
  netShopProfit: number;
  cashInHand: number;
  upiReceived: number;
  creditDue: number;
  transactionCount: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}