-- Website visitor analytics. Writes are performed only by the server using the service-role key.
create table if not exists public.website_visitors (
  visitor_id uuid primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_page text not null default '/',
  pageviews integer not null default 1,
  ip_address text,
  user_agent text,
  device text,
  browser text,
  operating_system text,
  referrer text
);

create index if not exists website_visitors_last_seen_idx
  on public.website_visitors (last_seen_at desc);

alter table public.website_visitors enable row level security;
-- Intentionally no anon/authenticated policies: visitor records are private.

create or replace function public.record_website_visit(
  p_visitor_id uuid,
  p_page text,
  p_ip text,
  p_user_agent text,
  p_device text,
  p_browser text,
  p_os text,
  p_referrer text default null
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.website_visitors (
    visitor_id, last_seen_at, last_page, pageviews, ip_address,
    user_agent, device, browser, operating_system, referrer
  )
  values (
    p_visitor_id, now(), left(p_page, 500), 1, left(p_ip, 64),
    left(p_user_agent, 1000), left(p_device, 30), left(p_browser, 30),
    left(p_os, 30), left(p_referrer, 1000)
  )
  on conflict (visitor_id) do update set
    last_seen_at = now(),
    last_page = excluded.last_page,
    pageviews = public.website_visitors.pageviews + case when public.website_visitors.last_page is distinct from excluded.last_page then 1 else 0 end,
    ip_address = excluded.ip_address,
    user_agent = excluded.user_agent,
    device = excluded.device,
    browser = excluded.browser,
    operating_system = excluded.operating_system,
    referrer = coalesce(excluded.referrer, public.website_visitors.referrer);
$$;

revoke all on function public.record_website_visit(uuid, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_website_visit(uuid, text, text, text, text, text, text, text) to service_role;
