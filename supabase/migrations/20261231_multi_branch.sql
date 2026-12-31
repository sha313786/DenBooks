-- Multi-Branch Support for DenBooks (up to 5 branches per tenant owner)
-- Safe & non-destructive: all branch_id columns are nullable so existing rows remain intact as Main Branch.

create table if not exists public.branches (
  id text primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  code text default '',
  address text default '',
  phone text default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_branches_tenant_id on public.branches(tenant_id);

alter table public.branches enable row level security;

drop policy if exists "Owners manage their own branches" on public.branches;
create policy "Owners manage their own branches"
  on public.branches
  for all
  using (auth.uid() = tenant_id)
  with check (auth.uid() = tenant_id);

-- Optional branch scoping columns (nullable = belongs to Main Branch)
alter table public.account_transactions add column if not exists branch_id text;
alter table public.portal_wallets add column if not exists branch_id text;
alter table public.employees add column if not exists branch_id text;

create index if not exists idx_account_transactions_branch_id on public.account_transactions(branch_id);
create index if not exists idx_portal_wallets_branch_id on public.portal_wallets(branch_id);
create index if not exists idx_employees_branch_id on public.employees(branch_id);
