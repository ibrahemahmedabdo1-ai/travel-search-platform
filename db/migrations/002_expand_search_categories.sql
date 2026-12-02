-- Expand supported search categories without changing existing records.
alter table search_sessions drop constraint if exists search_sessions_category_check;
alter table search_sessions
  add constraint search_sessions_category_check
  check (category in ('stays','flights','cars','activities','transfers','esim','storage','insurance','tours','bikes','rail','bus'));

-- First-party click attribution. Do not store raw IP addresses or sensitive traveller data.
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
