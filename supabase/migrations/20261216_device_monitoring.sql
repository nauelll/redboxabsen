-- REDBOX DEVICE MONITORING
-- Run via Supabase migrations / SQL Editor. This function exposes session metadata to allowlisted admins only.
create or replace function public.admin_device_sessions()
returns table (
  session_id uuid,
  user_id uuid,
  email text,
  created_at timestamptz,
  updated_at timestamptz,
  ip_address text,
  user_agent text,
  not_after timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  ) then
    raise exception 'Akses ditolak: hanya admin REDBOX yang dapat melihat sesi perangkat.';
  end if;

  return query
  select
    s.id,
    s.user_id,
    u.email::text,
    s.created_at,
    s.updated_at,
    s.ip::text,
    s.user_agent,
    s.not_after
  from auth.sessions s
  join auth.users u on u.id = s.user_id
  order by s.updated_at desc
  limit 500;
end;
$$;

revoke all on function public.admin_device_sessions() from public, anon;
grant execute on function public.admin_device_sessions() to authenticated;
