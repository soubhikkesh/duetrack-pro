-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Firms
create table public.firms (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamp with time zone default now()
);

-- 2. Users (extends auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  firm_id uuid references public.firms(id) not null,
  role text not null check (role in ('admin', 'staff')),
  full_name text,
  email text,
  created_at timestamp with time zone default now()
);

-- 3. Clients
create table public.clients (
  id uuid primary key default uuid_generate_v4(),
  firm_id uuid references public.firms(id) not null,
  name text not null,
  pan text,
  gstin text,
  email text,
  phone text,
  created_at timestamp with time zone default now()
);

-- 4. Services
create table public.services (
  id uuid primary key default uuid_generate_v4(),
  firm_id uuid references public.firms(id) not null,
  name text not null,
  description text,
  frequency text check (frequency in ('monthly', 'quarterly', 'half-yearly', 'yearly', 'one-time')),
  created_at timestamp with time zone default now()
);

-- 5. Client Services (Subscriptions)
create table public.client_services (
  id uuid primary key default uuid_generate_v4(),
  firm_id uuid references public.firms(id) not null,
  client_id uuid references public.clients(id) on delete cascade not null,
  service_id uuid references public.services(id) on delete cascade not null,
  created_at timestamp with time zone default now(),
  unique(client_id, service_id)
);

-- 6. Deadlines
create table public.deadlines (
  id uuid primary key default uuid_generate_v4(),
  firm_id uuid references public.firms(id) not null,
  client_id uuid references public.clients(id) on delete cascade not null,
  service_id uuid references public.services(id) on delete cascade not null,
  due_date date not null,
  status text not null check (status in ('pending', 'completed')) default 'pending',
  period_label text, -- e.g. "Jan 2024"
  created_at timestamp with time zone default now()
);

-- 7. Proofs
create table public.proofs (
  id uuid primary key default uuid_generate_v4(),
  deadline_id uuid references public.deadlines(id) on delete cascade not null,
  file_path text not null,
  file_name text not null,
  uploaded_by uuid references public.users(id) null,
  uploaded_at timestamp with time zone default now()
);

-- ENABLE ROW LEVEL SECURITY
alter table public.firms enable row level security;
alter table public.users enable row level security;
alter table public.clients enable row level security;
alter table public.services enable row level security;
alter table public.client_services enable row level security;
alter table public.deadlines enable row level security;
alter table public.proofs enable row level security;

-- RLS HELPERS
create or replace function public.get_user_firm_id()
returns uuid as $$
  select firm_id from public.users where id = auth.uid();
$$ language sql security definer;

-- POLICIES

-- Firms
create policy "Users can view their own firm" on public.firms
  for select using (id = public.get_user_firm_id());

-- Users
create policy "Users can view members of their firm" on public.users
  for select using (firm_id = public.get_user_firm_id());
create policy "Admins can update members of their firm" on public.users
  for update using (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));

-- Clients
create policy "Users can view clients of their firm" on public.clients
  for select using (firm_id = public.get_user_firm_id());
create policy "Admins can insert clients" on public.clients
  for insert with check (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));
create policy "Admins can update clients" on public.clients
  for update using (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));
create policy "Admins can delete clients" on public.clients
  for delete using (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));

-- Services
create policy "Users can view services of their firm" on public.services
  for select using (firm_id = public.get_user_firm_id());
create policy "Admins can insert services" on public.services
  for insert with check (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));
create policy "Admins can update services" on public.services
  for update using (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));
create policy "Admins can delete services" on public.services
  for delete using (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));

-- Client Services
create policy "Users can view client services of their firm" on public.client_services
  for select using (firm_id = public.get_user_firm_id());
create policy "Admins can insert client services" on public.client_services
  for insert with check (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));
create policy "Admins can delete client services" on public.client_services
  for delete using (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));

-- Deadlines
create policy "Users can view deadlines of their firm" on public.deadlines
  for select using (firm_id = public.get_user_firm_id());
create policy "Admins can insert deadlines" on public.deadlines
  for insert with check (firm_id = public.get_user_firm_id() and exists (select 1 from public.users where id = auth.uid() and role = 'admin'));
create policy "Users can update deadlines of their firm" on public.deadlines
  for update using (firm_id = public.get_user_firm_id());

-- Proofs
create policy "Users can view proofs of their firm" on public.proofs
  for select using (exists (select 1 from public.deadlines where public.deadlines.id = public.proofs.deadline_id and public.deadlines.firm_id = public.get_user_firm_id()));
create policy "Users can insert proofs for their firm" on public.proofs
  for insert with check (exists (select 1 from public.deadlines where public.deadlines.id = public.proofs.deadline_id and public.deadlines.firm_id = public.get_user_firm_id()));
