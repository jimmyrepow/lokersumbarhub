set search_path = public;

create extension if not exists "pgcrypto";

create type public.user_role as enum ('job_seeker', 'employer', 'admin');
create type public.account_status as enum ('active', 'suspended', 'pending');
create type public.job_status as enum ('draft', 'pending', 'approved', 'rejected', 'revision', 'expired', 'suspended');
create type public.application_status as enum ('terkirim', 'ditinjau', 'dalam_seleksi', 'wawancara', 'diterima', 'ditolak');
create type public.work_arrangement as enum ('on-site', 'hybrid', 'remote');
create type public.verification_status as enum ('unverified', 'pending', 'verified', 'rejected');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'job_seeker',
  status public.account_status not null default 'active',
  email_verified boolean not null default false,
  full_name text not null default '',
  phone text,
  address text,
  city text,
  birth_date date,
  gender text,
  headline text,
  summary text,
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  skills text[] not null default '{}',
  certifications text[] not null default '{}',
  portfolio_url text,
  linkedin_url text,
  preferred_categories text[] not null default '{}',
  preferred_locations text[] not null default '{}',
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_seekers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  desired_position text,
  desired_salary_min integer check (desired_salary_min >= 0),
  willing_to_relocate boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) >= 3),
  slug text not null unique,
  industry text not null,
  location text not null,
  address text not null,
  website text,
  phone text not null,
  pic_name text not null,
  description text not null,
  logo_url text,
  verified boolean not null default false,
  verification_status public.verification_status not null default 'unverified',
  status text not null default 'active' check (status in ('active', 'suspended')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_verifications (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  business_license text not null,
  npwp text,
  document_note text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'revision')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.job_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  icon text,
  description text
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  type text not null check (type in ('Kota', 'Kabupaten'))
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) >= 5),
  company_id uuid not null references public.companies(id) on delete cascade,
  category_id uuid not null references public.job_categories(id),
  location text not null,
  address_detail text,
  employment_type text not null check (employment_type in ('Full Time', 'Part Time', 'Freelance', 'Contract', 'Internship')),
  work_arrangement public.work_arrangement not null default 'on-site',
  salary_min integer check (salary_min is null or salary_min >= 0),
  salary_max integer check (salary_max is null or salary_max >= 0),
  education text not null,
  experience_min integer not null default 0 check (experience_min >= 0),
  description text not null,
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  skills text[] not null default '{}',
  benefits text[] not null default '{}',
  working_schedule text,
  application_method text not null default 'platform' check (application_method in ('platform', 'external')),
  external_url text,
  deadline timestamptz not null,
  status public.job_status not null default 'pending',
  featured boolean not null default false,
  is_demo boolean not null default false,
  moderation_note text,
  views integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (salary_max is null or salary_min is null or salary_max >= salary_min)
);

create table if not exists public.job_requirements (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  label text not null,
  required boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null check (mime_type = 'application/pdf'),
  size integer not null check (size > 0 and size <= 5242880),
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  cover_letter text,
  resume_id uuid references public.resumes(id) on delete set null,
  status public.application_status not null default 'terkirim',
  employer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, user_id)
);

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'system',
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  category_id uuid references public.article_categories(id),
  cover_color text default '#1255A0',
  author text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled')),
  published_at timestamptz,
  scheduled_at timestamptz,
  read_minutes integer not null default 4,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete set null,
  company_id uuid references public.companies(id) on delete set null,
  reporter_name text not null,
  reporter_email text not null,
  reason text not null,
  details text not null,
  status text not null default 'new' check (status in ('new', 'reviewing', 'resolved', 'dismissed')),
  admin_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  status text not null default 'pending' check (status in ('pending', 'published', 'hidden')),
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);

create table if not exists public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id),
  admin_email text not null,
  action text not null,
  target_type text not null,
  target_id text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null default 'LokerSumbarHub',
  tagline text not null default 'Temukan Peluang, Bangun Karier.',
  contact_email text,
  contact_phone text,
  address text,
  hero_headline text,
  hero_subtext text,
  employer_cta_title text,
  maintenance_mode boolean not null default false,
  demo_banner boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_jobs_status_deadline on public.jobs (status, deadline desc);
create index if not exists idx_jobs_category on public.jobs (category_id);
create index if not exists idx_jobs_location on public.jobs (location);
create index if not exists idx_jobs_company on public.jobs (company_id);
create index if not exists idx_jobs_search on public.jobs using gin (to_tsvector('indonesian', title || ' ' || description));
create index if not exists idx_applications_user on public.applications (user_id, created_at desc);
create index if not exists idx_applications_company on public.applications (company_id, status);
create index if not exists idx_saved_jobs_user on public.saved_jobs (user_id);
create index if not exists idx_notifications_user on public.notifications (user_id, read, created_at desc);
create index if not exists idx_companies_owner on public.companies (owner_id);
create index if not exists idx_reports_status on public.job_reports (status, created_at desc);
create index if not exists idx_admin_logs_created on public.admin_logs (created_at desc);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.owns_company(company uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.companies
    where id = company and owner_id = auth.uid()
  );
$$;

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists trg_jobs_updated on public.jobs;
create trigger trg_jobs_updated before update on public.jobs for each row execute function public.touch_updated_at();
drop trigger if exists trg_companies_updated on public.companies;
create trigger trg_companies_updated before update on public.companies for each row execute function public.touch_updated_at();
drop trigger if exists trg_applications_updated on public.applications;
create trigger trg_applications_updated before update on public.applications for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.job_seekers enable row level security;
alter table public.companies enable row level security;
alter table public.company_verifications enable row level security;
alter table public.job_categories enable row level security;
alter table public.locations enable row level security;
alter table public.jobs enable row level security;
alter table public.job_requirements enable row level security;
alter table public.resumes enable row level security;
alter table public.applications enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.notifications enable row level security;
alter table public.article_categories enable row level security;
alter table public.articles enable row level security;
alter table public.job_reports enable row level security;
alter table public.reviews enable row level security;
alter table public.admin_logs enable row level security;
alter table public.website_settings enable row level security;

create policy "profiles_self_read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create or replace function public.current_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create policy "profiles_self_update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = public.current_role());

create policy "job_seekers_self" on public.job_seekers for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid());

create policy "companies_public_read" on public.companies for select using (status = 'active' or owner_id = auth.uid() or public.is_admin());
create policy "companies_owner_insert" on public.companies for insert with check (owner_id = auth.uid());
create policy "companies_owner_update" on public.companies for update using (owner_id = auth.uid() or public.is_admin()) with check (
  case when public.is_admin() then true
  else owner_id = auth.uid() and verified = false and verification_status in ('unverified', 'rejected')
  end
);

create policy "verifications_read" on public.company_verifications for select using (public.is_admin() or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid()));
create policy "verifications_insert" on public.company_verifications for insert with check (exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid()));
create policy "verifications_admin_update" on public.company_verifications for update using (public.is_admin());

create policy "categories_public" on public.job_categories for select using (true);
create policy "categories_admin_write" on public.job_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "locations_public" on public.locations for select using (true);
create policy "locations_admin_write" on public.locations for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.owner_check() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.jobs j join public.companies c on c.id = j.company_id
    where c.owner_id = auth.uid()
  );
$$;

create policy "jobs_public_read" on public.jobs for select using (status = 'approved' and deadline > now() or public.owner_check());
create policy "jobs_employer_write" on public.jobs for insert with check (public.is_admin() or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid() and c.status = 'active'));
create policy "jobs_owner_update" on public.jobs for update using (public.is_admin() or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())) with check (public.is_admin() or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid() and status in ('draft', 'pending', 'revision', 'expired') and featured = false));
create policy "jobs_owner_delete" on public.jobs for delete using (public.is_admin() or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid() and status = 'draft'));

create policy "job_requirements_read" on public.job_requirements for select using (true);
create policy "job_requirements_admin" on public.job_requirements for all using (public.is_admin()) with check (public.is_admin());

create policy "resumes_self" on public.resumes for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid());

create policy "applications_read" on public.applications for select using (user_id = auth.uid() or public.owns_company(company_id) or public.is_admin());
create policy "applications_insert" on public.applications for insert with check (user_id = auth.uid() and exists (select 1 from public.jobs j where j.id = job_id and j.status = 'approved' and j.deadline > now()));
create policy "applications_employer_update" on public.applications for update using (public.owns_company(company_id) or public.is_admin());

create policy "saved_jobs_self" on public.saved_jobs for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notifications_self" on public.notifications for select using (user_id = auth.uid());
create policy "notifications_self_update" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "article_categories_public" on public.article_categories for select using (true);
create policy "article_categories_admin" on public.article_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "articles_public_read" on public.articles for select using (status = 'published' or public.is_admin());
create policy "articles_admin_write" on public.articles for all using (public.is_admin()) with check (public.is_admin());

create policy "reports_insert_public" on public.job_reports for insert with check (true);
create policy "reports_admin_read" on public.job_reports for select using (public.is_admin());
create policy "reports_admin_update" on public.job_reports for update using (public.is_admin());

create policy "reviews_public_read" on public.reviews for select using (status = 'published' or user_id = auth.uid() or public.is_admin());
create policy "reviews_self_insert" on public.reviews for insert with check (user_id = auth.uid());

create policy "admin_logs_admin" on public.admin_logs for select using (public.is_admin());
create policy "admin_logs_admin_insert" on public.admin_logs for insert with check (public.is_admin());

create policy "settings_public_read" on public.website_settings for select using (true);
create policy "settings_admin_update" on public.website_settings for update using (public.is_admin());

insert into public.website_settings (id) values (1) on conflict (id) do nothing;
