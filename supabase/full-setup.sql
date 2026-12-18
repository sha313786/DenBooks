-- ==============================================================================
-- DenBooks Complete Database Setup Script (Run in Supabase SQL Editor)
-- Creates all required tables, indexes, and RLS policies
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tenants
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL DEFAULT 'DenBooks Center',
    shop_name TEXT,
    owner_name TEXT,
    owner_phone TEXT,
    owner_email TEXT,
    slug TEXT UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    email TEXT,
    address TEXT,
    state TEXT DEFAULT 'Kerala',
    center_code TEXT,
    currency TEXT NOT NULL DEFAULT 'INR',
    currency_symbol TEXT NOT NULL DEFAULT '₹',
    logo_url TEXT,
    subscription_tier VARCHAR(50) DEFAULT 'trial',
    subscription_plan TEXT NOT NULL DEFAULT 'trial',
    subscription_status TEXT NOT NULL DEFAULT 'TRIAL_ACTIVE',
    trial_ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),
    subscription_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '14 days'),
    is_locked BOOLEAN DEFAULT FALSE,
    lock_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. Tenant Users
CREATE TABLE IF NOT EXISTS public.tenant_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'owner',
    full_name TEXT NOT NULL,
    phone TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE (tenant_id, user_id)
);

-- 3. Employees / Staff
CREATE TABLE IF NOT EXISTS public.employees (
    id TEXT PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'Staff',
    pin TEXT NOT NULL DEFAULT '1234',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    joined_date TEXT,
    daily_target NUMERIC(10,2),
    permissions JSONB DEFAULT '{}'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Portal Wallets
CREATE TABLE IF NOT EXISTS public.portal_wallets (
    id TEXT PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    balance NUMERIC(12,2) NOT NULL DEFAULT 0,
    min_alert_balance NUMERIC(12,2) NOT NULL DEFAULT 500,
    last_topup_date TIMESTAMPTZ,
    last_topup_amount NUMERIC(12,2),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. Account Transactions (Daybook)
CREATE TABLE IF NOT EXISTS public.account_transactions (
    id TEXT PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'portal_topup')),
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    amount NUMERIC(12,2) NOT NULL,
    govt_fee NUMERIC(12,2) DEFAULT 0,
    service_charge NUMERIC(12,2) DEFAULT 0,
    payment_method TEXT NOT NULL,
    reference_id TEXT,
    customer_name TEXT,
    customer_phone TEXT,
    is_settled BOOLEAN NOT NULL DEFAULT TRUE,
    wallet_name TEXT,
    employee_id TEXT,
    employee_name TEXT,
    items JSONB,
    payment_split JSONB,
    invoice_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. Customers & Service Requests
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.service_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id TEXT UNIQUE NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    service TEXT NOT NULL,
    contact_method TEXT NOT NULL DEFAULT 'Phone',
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    amount NUMERIC(10,2),
    govt_fee NUMERIC(10,2),
    service_charge NUMERIC(10,2),
    payment_status TEXT DEFAULT 'Unpaid',
    employee_id TEXT,
    employee_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 7. Queue Tokens
CREATE TABLE IF NOT EXISTS public.queue_tokens (
    id TEXT PRIMARY KEY,
    token_number TEXT NOT NULL,
    token_sequence INTEGER NOT NULL DEFAULT 1,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT,
    service_requested TEXT,
    priority TEXT NOT NULL DEFAULT 'Normal',
    status TEXT NOT NULL DEFAULT 'Waiting',
    counter_assigned TEXT,
    notes TEXT,
    employee_id TEXT,
    employee_name TEXT,
    called_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 8. Counter Products & Service Charges
CREATE TABLE IF NOT EXISTS public.counter_products (
    id TEXT PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    rate NUMERIC(10,2) NOT NULL,
    unit TEXT NOT NULL DEFAULT 'unit',
    category TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.service_charges (
    id TEXT PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    default_charge NUMERIC(10,2) NOT NULL,
    category TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. Payment Submissions & UPI Verifications
CREATE TABLE IF NOT EXISTS public.payment_submissions (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    shop_name TEXT NOT NULL,
    owner_name TEXT,
    owner_phone TEXT,
    plan TEXT NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    utr_number TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    notes TEXT,
    billing_cycle TEXT DEFAULT 'monthly',
    invoice_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    approved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.subscription_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    tier VARCHAR(50) NOT NULL,
    billing_cycle VARCHAR(20) NOT NULL,
    amount_inr NUMERIC(10, 2) NOT NULL,
    order_status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.upi_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.subscription_orders(id) ON DELETE SET NULL,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    utr_number VARCHAR(12) NOT NULL UNIQUE,
    amount_claimed NUMERIC(10, 2) NOT NULL,
    payee_vpa VARCHAR(100) NOT NULL,
    screenshot_url TEXT,
    verification_status VARCHAR(30) DEFAULT 'PENDING_REVIEW',
    admin_notes TEXT,
    verified_by VARCHAR(50),
    grace_access_granted BOOLEAN DEFAULT FALSE,
    submitted_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    verified_at TIMESTAMPTZ
);

-- 10. RPC for atomic Service Request creation
CREATE OR REPLACE FUNCTION public.create_service_request(
    p_full_name TEXT,
    p_phone TEXT,
    p_email TEXT,
    p_service TEXT,
    p_contact_method TEXT,
    p_description TEXT
)
RETURNS TABLE(request_id TEXT, customer_id UUID, status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_customer_id UUID;
    v_request_id TEXT;
BEGIN
    SELECT id INTO v_customer_id FROM public.customers WHERE phone = p_phone LIMIT 1;
    IF v_customer_id IS NULL THEN
        INSERT INTO public.customers (full_name, phone, email)
        VALUES (p_full_name, p_phone, p_email)
        RETURNING id INTO v_customer_id;
    ELSE
        UPDATE public.customers
        SET full_name = p_full_name,
            email = COALESCE(p_email, email),
            updated_at = NOW()
        WHERE id = v_customer_id;
    END IF;

    v_request_id := 'DD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 4));

    INSERT INTO public.service_requests (request_id, customer_id, service, contact_method, description, status)
    VALUES (v_request_id, v_customer_id, p_service, p_contact_method, p_description, 'Pending');

    RETURN QUERY SELECT v_request_id, v_customer_id, 'Pending'::TEXT;
END;
$$;

-- 11. Ensure columns & Row Level Security (RLS) Policies for Authenticated Users
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'trial';
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'trial';
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS last_payment_utr TEXT;
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS frontdesk_plugins JSONB DEFAULT '{"queueTokens": true, "receptionIntake": true, "citizenRequests": true}'::jsonb;
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT 'Citizen Service Center / CSC';

ALTER TABLE public.queue_tokens ADD COLUMN IF NOT EXISTS date DATE NOT NULL DEFAULT CURRENT_DATE;
ALTER TABLE public.queue_tokens ADD COLUMN IF NOT EXISTS token_sequence INTEGER NOT NULL DEFAULT 1;
ALTER TABLE public.queue_tokens ADD COLUMN IF NOT EXISTS service_requested TEXT;
ALTER TABLE public.queue_tokens ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'Normal';

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated full access to tenants" ON public.tenants;
CREATE POLICY "Allow authenticated full access to tenants"
ON public.tenants FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon insert to tenants for signup" ON public.tenants;
CREATE POLICY "Allow anon insert to tenants for signup"
ON public.tenants FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full access to tenant_users" ON public.tenant_users;
CREATE POLICY "Allow authenticated full access to tenant_users"
ON public.tenant_users FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full access to employees" ON public.employees;
CREATE POLICY "Allow tenant-scoped access to employees"
ON public.employees FOR ALL TO authenticated
USING (tenant_id = auth.uid() OR tenant_id IN (SELECT tenant_id FROM public.tenant_users WHERE user_id = auth.uid()))
WITH CHECK (tenant_id = auth.uid() OR tenant_id IN (SELECT tenant_id FROM public.tenant_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Allow authenticated full access to portal_wallets" ON public.portal_wallets;
CREATE POLICY "Allow tenant-scoped access to portal_wallets"
ON public.portal_wallets FOR ALL TO authenticated
USING (tenant_id = auth.uid() OR tenant_id IN (SELECT tenant_id FROM public.tenant_users WHERE user_id = auth.uid()))
WITH CHECK (tenant_id = auth.uid() OR tenant_id IN (SELECT tenant_id FROM public.tenant_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Allow authenticated full access to account_transactions" ON public.account_transactions;
CREATE POLICY "Allow tenant-scoped access to account_transactions"
ON public.account_transactions FOR ALL TO authenticated
USING (tenant_id = auth.uid() OR tenant_id IN (SELECT tenant_id FROM public.tenant_users WHERE user_id = auth.uid()))
WITH CHECK (tenant_id = auth.uid() OR tenant_id IN (SELECT tenant_id FROM public.tenant_users WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Allow authenticated full access to customers" ON public.customers;
CREATE POLICY "Allow authenticated full access to customers"
ON public.customers FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full access to service_requests" ON public.service_requests;
CREATE POLICY "Allow authenticated full access to service_requests"
ON public.service_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated full access to queue_tokens" ON public.queue_tokens;
CREATE POLICY "Allow authenticated full access to queue_tokens"
ON public.queue_tokens FOR ALL TO authenticated USING (true) WITH CHECK (true);
