-- DenBooks Performance & Supabase Free Tier Indexes
-- Run once in Supabase SQL Editor (safe and idempotent: IF NOT EXISTS)

CREATE INDEX IF NOT EXISTS idx_account_tx_tenant_date_created
  ON public.account_transactions (tenant_id, transaction_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_account_tx_tenant_emp_date
  ON public.account_transactions (tenant_id, employee_id, transaction_date DESC);

CREATE INDEX IF NOT EXISTS idx_account_tx_tenant_ref
  ON public.account_transactions (tenant_id, reference_id);

CREATE INDEX IF NOT EXISTS idx_portal_wallets_tenant
  ON public.portal_wallets (tenant_id);

CREATE INDEX IF NOT EXISTS idx_employees_tenant_active
  ON public.employees (tenant_id, is_active);

CREATE INDEX IF NOT EXISTS idx_tenants_owner_email_lower
  ON public.tenants (LOWER(owner_email));

CREATE INDEX IF NOT EXISTS idx_upi_verifications_status
  ON public.upi_verifications (verification_status, submitted_at DESC);
