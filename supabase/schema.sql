-- Lords Fintech App — Supabase PostgreSQL Schema (Stage 2A)
-- Run this SQL once in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Per-user bank state table (stores wallets, cards, KYC, FD goals, ledger entries, audit logs)
create table if not exists public.bank_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Enable Row-Level Security (RLS) so each user ONLY accesses their own data
alter table public.bank_states enable row level security;

create policy "Users can read own bank state"
  on public.bank_states for select
  using (auth.uid() = user_id);

create policy "Users can insert own bank state"
  on public.bank_states for insert
  with check (auth.uid() = user_id);

create policy "Users can update own bank state"
  on public.bank_states for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own bank state"
  on public.bank_states for delete
  using (auth.uid() = user_id);
