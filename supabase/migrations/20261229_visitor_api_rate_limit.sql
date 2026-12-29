-- Persistent, atomic rate limiting for the public visitor tracking endpoint.
create table if not exists public.website_visitor_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1
);

alter table public.website_visitor_rate_limits enable row level security;
-- No client policies: only the server-side service role may use the limiter.

create or replace function public.check_website_visitor_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  insert into public.website_visitor_rate_limits (ip_hash, window_started_at, request_count)
  values (left(p_ip_hash, 64), now(), 1)
  on conflict (ip_hash) do update
  set
    window_started_at = case
      when public.website_visitor_rate_limits.window_started_at < now() - interval '1 minute'
      then now()
      else public.website_visitor_rate_limits.window_started_at
    end,
    request_count = case
      when public.website_visitor_rate_limits.window_started_at < now() - interval '1 minute'
      then 1
      else public.website_visitor_rate_limits.request_count + 1
    end
  returning request_count into current_count;

  return current_count <= 30;
end;
$$;

revoke all on function public.check_website_visitor_rate_limit(text) from public, anon, authenticated;
grant execute on function public.check_website_visitor_rate_limit(text) to service_role;

-- Keep the table bounded by removing expired windows during each rate-limit check.
create or replace function public.check_website_visitor_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  delete from public.website_visitor_rate_limits
  where window_started_at < now() - interval '1 day';

  insert into public.website_visitor_rate_limits (ip_hash, window_started_at, request_count)
  values (left(p_ip_hash, 64), now(), 1)
  on conflict (ip_hash) do update
  set
    window_started_at = case
      when public.website_visitor_rate_limits.window_started_at < now() - interval '1 minute'
      then now()
      else public.website_visitor_rate_limits.window_started_at
    end,
    request_count = case
      when public.website_visitor_rate_limits.window_started_at < now() - interval '1 minute'
      then 1
      else public.website_visitor_rate_limits.request_count + 1
    end
  returning request_count into current_count;

  return current_count <= 30;
end;
$$;
