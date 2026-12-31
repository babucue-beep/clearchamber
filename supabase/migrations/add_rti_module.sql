-- ClearChamber RTI Module Migration
-- Supports Citizen (B2C) and Firm (B2B) modes with RLS

create extension if not exists "pgcrypto";

-- 1. RTI Applications
create table if not exists public.rti_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_mode text not null check (workspace_mode in ('citizen', 'firm')),
  case_id uuid null, -- Optional link to Firm matters table
  public_authority text not null,
  pio_name_address text,
  filing_channel text not null default 'post' check (filing_channel in ('online', 'post', 'in_person')),
  subject_summary text not null,
  questions_json jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (
    status in ('draft', 'filed', 'replied', 'first_appeal', 'second_appeal', 'closed')
  ),
  is_urgent_life_liberty boolean not null default false,
  filed_date date,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. RTI Appeals (First Appeal / Second Appeal)
create table if not exists public.rti_appeals (
  id uuid primary key default gen_random_uuid(),
  rti_id uuid not null references public.rti_applications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  appeal_level text not null check (appeal_level in ('first_appeal', 'second_appeal')),
  authority_name text not null,
  grounds_summary text not null,
  filed_date date,
  hearing_date date,
  status text not null default 'draft' check (
    status in ('draft', 'filed', 'hearing_scheduled', 'decided', 'closed')
  ),
  created_at timestamptz not null default now()
);

-- 3. RTI Documents (Receipts, Replies, Orders)
create table if not exists public.rti_documents (
  id uuid primary key default gen_random_uuid(),
  rti_id uuid not null references public.rti_applications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_type text not null check (
    doc_type in ('application_pdf', 'postal_receipt', 'pio_reply', 'appeal_order')
  ),
  file_name text not null,
  storage_path text not null,
  uploaded_at timestamptz not null default now()
);

-- Indexes for faster lookups
create index if not exists idx_rti_apps_user_mode on public.rti_applications(user_id, workspace_mode);
create index if not exists idx_rti_apps_status on public.rti_applications(status);
create index if not exists idx_rti_appeals_rti on public.rti_appeals(rti_id);
create index if not exists idx_rti_docs_rti on public.rti_documents(rti_id);

-- Auto-update updated_at trigger
create or replace function public.set_rti_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_rti_apps_updated_at on public.rti_applications;
create trigger trg_rti_apps_updated_at
before update on public.rti_applications
for each row execute function public.set_rti_updated_at();

-- Enable Row-Level Security (RLS)
alter table public.rti_applications enable row level security;
alter table public.rti_appeals enable row level security;
alter table public.rti_documents enable row level security;

-- RLS Policies: users only access their own records
create policy "Users can view own RTI applications"
  on public.rti_applications for select using (auth.uid() = user_id);
create policy "Users can insert own RTI applications"
  on public.rti_applications for insert with check (auth.uid() = user_id);
create policy "Users can update own RTI applications"
  on public.rti_applications for update using (auth.uid() = user_id);
create policy "Users can delete own RTI applications"
  on public.rti_applications for delete using (auth.uid() = user_id);

create policy "Users can view own RTI appeals"
  on public.rti_appeals for select using (auth.uid() = user_id);
create policy "Users can insert own RTI appeals"
  on public.rti_appeals for insert with check (auth.uid() = user_id);
create policy "Users can update own RTI appeals"
  on public.rti_appeals for update using (auth.uid() = user_id);
create policy "Users can delete own RTI appeals"
  on public.rti_appeals for delete using (auth.uid() = user_id);

create policy "Users can view own RTI documents"
  on public.rti_documents for select using (auth.uid() = user_id);
create policy "Users can insert own RTI documents"
  on public.rti_documents for insert with check (auth.uid() = user_id);
create policy "Users can delete own RTI documents"
  on public.rti_documents for delete using (auth.uid() = user_id);
