-- Supabase pauses Free plan projects that see too little user database
-- activity over a week; API calls to the project count
-- (https://supabase.com/docs/guides/platform/free-project-pausing).
-- .github/workflows/supabase-keepalive.yml calls this twice a day through the
-- REST API as a signed-out caller (#285).
--
-- A function rather than a table read: anon has no privileges on the app's
-- tables, and that stays so. It reads nothing, runs with the caller's rights,
-- and only anon and authenticated may call it.
create function public.keepalive()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select true;
$$;

revoke execute on function public.keepalive() from public;
grant execute on function public.keepalive() to anon, authenticated;
