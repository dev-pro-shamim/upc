-- Run this in your Supabase SQL Editor
create extension if not exists "pgcrypto";

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  full_name text not null,
  phone text not null,
  email text not null,
  brand_name text not null,
  amazon_link text not null,
  package_id text not null check (package_id in ('starter', 'growth', 'enterprise')),
  package_name text not null,
  product_price integer not null check (product_price in (750, 899, 999)),
  tax_amount integer not null default 30 check (tax_amount = 30),
  total_amount integer not null,
  order_status text not null default 'Pending' check (
    order_status in ('Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled')
  ),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Deny direct public/anon reads & writes; server Route Handlers use service role.
create policy "deny_anon_all" on public.orders
  for all
  to anon
  using (false)
  with check (false);
