-- Persistent rate limiting table for /api/staff/login
-- Service role only (RLS enabled with no public/authenticated policies)

CREATE TABLE IF NOT EXISTS public.staff_login_attempts (
    rate_key TEXT PRIMARY KEY,
    attempt_count INTEGER NOT NULL DEFAULT 0,
    reset_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_login_attempts_reset_at
    ON public.staff_login_attempts (reset_at);

ALTER TABLE public.staff_login_attempts ENABLE ROW LEVEL SECURITY;

-- No anon/authenticated policies: only the server-side Supabase service role key accesses this table.
