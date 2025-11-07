create extension if not exists pgcrypto;
create table if not exists public.users (
  id uuid primary key,
  role text default 'freelancer' check (role in ('freelancer','pm','admin')),
  name text,
  email text unique,
  default_rate numeric(8,2) default 0,
  created_at timestamptz default now()
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client text,
  code text,
  created_at timestamptz default now()
);
create table if not exists public.timesheets (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid references public.users(id) on delete cascade,
  clock_in timestamptz not null,
  clock_out timestamptz not null,
  breaks_min integer default 0,
  travel boolean default false,
  status text default 'pending' check (status in ('draft','pending','approved','rejected')),
  created_at timestamptz default now()
);
