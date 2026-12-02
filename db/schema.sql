create extension if not exists pgcrypto;
create table if not exists search_sessions(id uuid primary key default gen_random_uuid(),category text not null check(category in ('stays','flights','cars','activities','transfers','esim','storage','insurance','tours','bikes','rail','bus')),origin text,destination text,departure_date date,return_date date,travellers integer not null default 1 check(travellers between 1 and 20),filters jsonb not null default '{}'::jsonb,created_at timestamptz not null default now());
create table if not exists affiliate_partners(id uuid primary key default gen_random_uuid(),name text not null,category text not null,status text not null default 'pending' check(status in ('pending','active','paused','rejected')),tracking_template text,api_config jsonb not null default '{}'::jsonb,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table if not exists offer_cache(id uuid primary key default gen_random_uuid(),partner_id uuid references affiliate_partners(id) on delete set null,external_offer_id text,category text not null,destination text,title text not null,price numeric(12,2),currency char(3),deeplink text,availability_status text not null default 'unknown',expires_at timestamptz,fetched_at timestamptz not null default now(),unique(partner_id,external_offer_id));
create index if not exists search_sessions_created_at_idx on search_sessions(created_at desc);
create index if not exists offer_cache_destination_idx on offer_cache(destination,category);
create index if not exists offer_cache_expires_at_idx on offer_cache(expires_at);


-- First-party affiliate click attribution. Raw IP addresses are not stored.
create table if not exists affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  partner_name text not null,
  search_session_id uuid references search_sessions(id) on delete set null,
  destination text,
  category text,
  created_at timestamptz not null default now()
);
create index if not exists affiliate_clicks_created_at_idx on affiliate_clicks(created_at desc);
create index if not exists affiliate_clicks_partner_idx on affiliate_clicks(partner_name, created_at desc);
