-- Global Platform Settings Table (UPI ID, Payee Name, Support Contact, Plan Pricing)
-- Run once in Supabase SQL Editor. Public read is via /api/platform-config (never exposes master_pin).
-- Writes are strictly restricted to authenticated Super Admin via service_role API route.

CREATE TABLE IF NOT EXISTS public.platform_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  upi_id TEXT NOT NULL DEFAULT 'denbooks@upi',
  payee_name TEXT NOT NULL DEFAULT 'DenBooks',
  company_name TEXT NOT NULL DEFAULT 'SRB Studios',
  company_address TEXT NOT NULL DEFAULT 'SRB Studios, Kerala, India',
  support_email TEXT NOT NULL DEFAULT 'support@denbooks.in',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  starter_monthly_price NUMERIC(10,2) DEFAULT 199,
  starter_yearly_price NUMERIC(10,2) DEFAULT 1499,
  pro_monthly_price NUMERIC(10,2) DEFAULT 349,
  pro_yearly_price NUMERIC(10,2) DEFAULT 2499,
  multi_monthly_price NUMERIC(10,2) DEFAULT 699,
  multi_yearly_price NUMERIC(10,2) DEFAULT 4999,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
