-- Tests for public.keepalive(), which supabase-keepalive.yml calls as anon so
-- the Free plan project isn't paused for inactivity.
-- Run with `npx supabase test db` against a local Supabase (see README).
begin;

create extension if not exists pgtap with schema extensions;

select plan(8);

-- Runs with the caller's rights, so it can never read more than the caller.
select is(
  (select prosecdef from pg_proc where oid = 'public.keepalive()'::regprocedure),
  false,
  'keepalive() is security invoker'
);
select is(
  (select proconfig from pg_proc where oid = 'public.keepalive()'::regprocedure),
  array['search_path=""'],
  'keepalive() pins an empty search_path'
);
select ok(has_function_privilege('anon', 'public.keepalive()', 'execute'), 'anon can execute keepalive()');
select ok(has_function_privilege('authenticated', 'public.keepalive()', 'execute'), 'authenticated can execute keepalive()');

set local role anon;
select is(public.keepalive(), true, 'keepalive() answers true for anon');
-- The function is the only thing opened to anon: the app's tables stay closed.
select throws_ok($$ select 1 from public.readings $$, '42501', null, 'anon still cannot read readings');
select throws_ok($$ select 1 from public.lesson_progress $$, '42501', null, 'anon still cannot read lesson_progress');
reset role;

-- No other caller gets it through the default PUBLIC grant.
select ok(
  not exists (
    select 1 from information_schema.routine_privileges
    where routine_schema = 'public' and routine_name = 'keepalive' and grantee = 'PUBLIC'
  ),
  'PUBLIC cannot execute keepalive()'
);

select * from finish();
rollback;
