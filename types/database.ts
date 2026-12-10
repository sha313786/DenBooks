export interface Json {
  [key: string]: string | number | boolean | null | Json[] | { [key: string]: Json };
}

export interface Tenant {
  id: string;
  shop_name: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string | null;
  state: string;
  center_code: string | null;
  plan: string;
  status: string;
  trial_ends_at: string;
  subscription_expires_at: string;
  is_locked: boolean;
  lock_reason: string | null;
  last_payment_utr: string | null;
  last_payment_date: string | null;
  last_invoice_number: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequest {
  id: string;
  request_id: string;
  customer_id: string;
  service: string;
  contact_method: "WhatsApp" | "Phone" | "Email";
  description: string;
  status: "Pending" | "Processing" | "Completed" | "Rejected";
  amount: number | null;
  govt_fee: number | null;
  service_charge: number | null;
  payment_status: "Paid" | "Unpaid" | null;
  employee_id: string | null;
  employee_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  created_at: string;
}

export interface AccountTransaction {
  id: string;
  transaction_date: string;
  created_at: string;
  type: "income" | "expense" | "portal_topup";
  category: string;
  title: string;
  description: string | null;
  amount: number;
  govt_fee: number | null;
  service_charge: number | null;
  payment_method: "Cash" | "UPI" | "Bank Transfer";
  reference_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  is_settled: boolean;
  wallet_name: string | null;
  employee_id: string | null;
  employee_name: string | null;
  items: Json | null;
  payment_split: Json | null;
  invoice_number: string | null;
}

export interface PortalWallet {
  id: string;
  name: string;
  category: string;
  balance: number;
  min_alert_balance: number;
  last_topup_date: string | null;
  last_topup_amount: number | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentSubmission {
  id: string;
  tenant_id: string;
  shop_name: string;
  owner_name: string;
  owner_phone: string;
  plan: string;
  amount: number;
  utr_number: string;
  status: "pending" | "approved" | "rejected";
  notes: string | null;
  billing_cycle: "monthly" | "annual" | null;
  invoice_number: string | null;
  created_at: string;
  approved_at: string | null;
}

export interface UpiVerification {
  id: string;
  order_id: string | null;
  tenant_id: string;
  utr_number: string;
  amount_claimed: number;
  payee_vpa: string;
  screenshot_url: string | null;
  grace_access_granted: boolean;
  verification_status: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
  verified_at: string | null;
  verified_by: string | null;
  admin_notes: string | null;
  submitted_at: string;
}

export interface SubscriptionOrder {
  id: string;
  tenant_id: string;
  tier: string;
  billing_cycle: "monthly" | "annual";
  order_status: "PENDING" | "PAID" | "EXPIRED";
  amount: number;
  created_at: string;
  updated_at: string;
}

export interface StaffAttendance {
  id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  punch_in_time: string | null;
  punch_out_time: string | null;
  total_hours: number | null;
  status: "Present" | "Absent" | "Late" | "Half Day";
  shift_type: "Morning" | "Evening" | "Night" | null;
  created_at: string;
  updated_at: string;
}

export interface QueueToken {
  id: string;
  token_number: string;
  customer_name: string;
  customer_phone: string | null;
  service_requested: string;
  priority: "Normal" | "Priority" | "Senior Citizen";
  counter_assigned: string;
  status: "Waiting" | "Serving" | "Completed" | "Cancelled";
  notes: string | null;
  employee_name: string;
  created_at: string;
  called_at: string | null;
  completed_at: string | null;
}

export interface CounterProduct {
  id: string;
  name: string;
  rate: number;
  unit: string;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceCharge {
  id: string;
  service_name: string;
  default_charge: number;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: Tenant;
        Insert: Omit<Tenant, "created_at" | "updated_at">;
        Update: Partial<Omit<Tenant, "id" | "created_at" | "updated_at">>;
      };
      service_requests: {
        Row: ServiceRequest;
        Insert: Omit<ServiceRequest, "created_at" | "updated_at">;
        Update: Partial<Omit<ServiceRequest, "id" | "created_at" | "updated_at">>;
      };
      customers: {
        Row: Customer;
        Insert: Omit<Customer, "created_at">;
        Update: Partial<Omit<Customer, "id" | "created_at">>;
      };
      account_transactions: {
        Row: AccountTransaction;
        Insert: Omit<AccountTransaction, "created_at">;
        Update: Partial<Omit<AccountTransaction, "id" | "created_at">>;
      };
      portal_wallets: {
        Row: PortalWallet;
        Insert: Omit<PortalWallet, "created_at" | "updated_at">;
        Update: Partial<Omit<PortalWallet, "id" | "created_at" | "updated_at">>;
      };
      payment_submissions: {
        Row: PaymentSubmission;
        Insert: Omit<PaymentSubmission, "created_at" | "approved_at">;
        Update: Partial<Omit<PaymentSubmission, "id" | "created_at" | "approved_at">>;
      };
      upi_verifications: {
        Row: UpiVerification;
        Insert: Omit<UpiVerification, "submitted_at">;
        Update: Partial<Omit<UpiVerification, "id" | "submitted_at">>;
      };
      subscription_orders: {
        Row: SubscriptionOrder;
        Insert: Omit<SubscriptionOrder, "created_at" | "updated_at">;
        Update: Partial<Omit<SubscriptionOrder, "id" | "created_at" | "updated_at">>;
      };
      staff_attendance: {
        Row: StaffAttendance;
        Insert: Omit<StaffAttendance, "created_at" | "updated_at">;
        Update: Partial<Omit<StaffAttendance, "id" | "created_at" | "updated_at">>;
      };
      queue_tokens: {
        Row: QueueToken;
        Insert: Omit<QueueToken, "created_at" | "called_at" | "completed_at">;
        Update: Partial<Omit<QueueToken, "id" | "created_at" | "called_at" | "completed_at">>;
      };
      counter_products: {
        Row: CounterProduct;
        Insert: Omit<CounterProduct, "created_at" | "updated_at">;
        Update: Partial<Omit<CounterProduct, "id" | "created_at" | "updated_at">>;
      };
      service_charges: {
        Row: ServiceCharge;
        Insert: Omit<ServiceCharge, "created_at" | "updated_at">;
        Update: Partial<Omit<ServiceCharge, "id" | "created_at" | "updated_at">>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}