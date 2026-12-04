-- AquaNiti — Community Water Monitoring & Household Registry
-- Complete Supabase PostgreSQL + Auth + Storage + Row-Level Security (RLS) Schema

-- 1. Profiles table linked to Supabase Auth users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null check (role in ('citizen', 'official')) default 'citizen',
  display_name text not null default 'Citizen User',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- 2. Households Registry (HH-01 to HH-25+)
create table if not exists public.households (
  house_id text primary key,
  owner_name text not null,
  address text not null,
  ward int not null check (ward between 1 and 5),
  family_members int not null check (family_members >= 1),
  tap_connection_jjm text not null check (tap_connection_jjm in ('Functional', 'Non-Functional', 'Not Connected')),
  toilet_facility_sbm text not null check (toilet_facility_sbm in ('Proper & Functional', 'Needs Repair', 'None')),
  rainwater_harvesting text not null check (rainwater_harvesting in ('Installed', 'Not Installed')),
  drainage_system text not null check (drainage_system in ('Covered & Proper', 'Open', 'Blocked')),
  water_quality_status text not null,
  complaint_status text not null check (complaint_status in ('None', 'Pending Review', 'Resolved')) default 'None',
  updated_at timestamptz not null default now()
);

alter table public.households enable row level security;

create policy "Anyone authenticated can read households"
  on public.households for select
  to authenticated
  using (true);

create policy "Only officials can insert households"
  on public.households for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'official')
  );

create policy "Only officials can update households"
  on public.households for update
  to authenticated
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'official')
  );

-- 3. Citizen Data Correction Complaints
create table if not exists public.complaints (
  id text primary key,
  house_id text not null references public.households(house_id) on delete cascade,
  owner_name text not null,
  disputed_field text not null,
  description text not null,
  submitted_by text not null,
  status text not null check (status in ('Pending Review', 'Resolved')) default 'Pending Review',
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table public.complaints enable row level security;

create policy "Authenticated users can read complaints"
  on public.complaints for select
  to authenticated
  using (true);

create policy "Citizens and officials can submit complaints"
  on public.complaints for insert
  to authenticated, anon
  with check (status = 'Pending Review');

create policy "Only officials can update complaint resolution status"
  on public.complaints for update
  to authenticated
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'official')
  );

-- 4. Governance Documents Metadata + Supabase Storage Bucket
create table if not exists public.documents (
  id text primary key,
  title text not null,
  scheme_code text not null,
  file_name text not null,
  file_type text not null,
  file_size text not null,
  uploaded_by text not null,
  uploaded_at timestamptz not null default now(),
  summary text not null,
  storage_path text
);

alter table public.documents enable row level security;

create policy "Authenticated users can read documents"
  on public.documents for select
  to authenticated
  using (true);

create policy "Only officials can insert documents"
  on public.documents for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'official')
  );

-- 5. Citizen-Official Q&A Forum
create table if not exists public.qa_posts (
  id text primary key,
  question text not null,
  asked_by text not null,
  ward int not null default 1,
  created_at timestamptz not null default now(),
  official_answer text,
  answered_by text,
  answered_at timestamptz
);

alter table public.qa_posts enable row level security;

create policy "Authenticated users can read Q&A"
  on public.qa_posts for select
  to authenticated
  using (true);

create policy "Authenticated users can post questions"
  on public.qa_posts for insert
  to authenticated
  with check (official_answer is null);

create policy "Only officials can publish answers"
  on public.qa_posts for update
  to authenticated
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'official')
  );

-- Storage Bucket for Official PDF/Image Uploads
insert into storage.buckets (id, name, public)
values ('governance-docs', 'governance-docs', true)
on conflict (id) do nothing;

create policy "Public read access for governance-docs"
  on storage.objects for select
  using (bucket_id = 'governance-docs');

create policy "Officials can upload to governance-docs"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'governance-docs'
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'official')
  );
