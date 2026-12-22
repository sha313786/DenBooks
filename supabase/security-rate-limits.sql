-- Persistent Login Rate Limiting Table (Service Role Only)
-- Run once in Supabase SQL Editor. RLS is enabled with no public policies,
-- so only server-side service_role API routes can read/write this table.

CREATE TABLE IF NOT EXISTS public.login_rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  reset_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_rate_limits_reset_at
  ON public.login_rate_limits (reset_at);

ALTER TABLE public.login_rate_limits ENABLE ROW LEVEL SECURITY;
