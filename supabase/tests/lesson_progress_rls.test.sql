-- Row-level security, shape and limit tests for public.lesson_progress.
-- Run with `npx supabase test db` against a local Supabase (see README).
begin;

create extension if not exists pgtap with schema extensions;

select plan(21);

-- Fixtures, created as the postgres superuser (bypasses RLS and the limit).
insert into auth.users (id, email, aud, role)
values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com', 'authenticated', 'authenticated');

insert into public.lesson_progress (user_id, lesson_id)
values
  ('11111111-1111-1111-1111-111111111111', 'what-tarot-is'),
  ('22222222-2222-2222-2222-222222222222', 'what-tarot-is');

-- Schema guards: RLS stays on and no update policy exists.
select ok(
  (select relrowsecurity from pg_class where oid = 'public.lesson_progress'::regclass),
  'row level security is enabled on lesson_progress'
);
select is_empty(
  $$ select policyname from pg_policies
     where schemaname = 'public' and tablename = 'lesson_progress' and cmd in ('UPDATE', 'ALL') $$,
  'lesson_progress has no update or catch-all policy'
);
-- Table privileges: the hosted project does not grant them by default, so
-- without these grants every request failed before reaching the policies.
select is(
  (select string_agg(privilege_type, ',' order by privilege_type)
     from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'lesson_progress' and grantee = 'authenticated'),
  'DELETE,INSERT,SELECT',
  'authenticated can select, insert and delete lesson_progress rows, and nothing else'
);
select is(
  (select string_agg(privilege_type, ',' order by privilege_type)
     from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'lesson_progress' and grantee = 'service_role'),
  'DELETE,INSERT,SELECT',
  'service_role (e2e fixtures) can select, insert and delete lesson_progress rows, and nothing else'
);
select is_empty(
  $$ select privilege_type from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'lesson_progress' and grantee = 'anon' $$,
  'anon has no privileges on lesson_progress'
);
-- Compares the text Postgres prints for each policy on purpose: it pins the
-- exact rule. A Postgres upgrade that prints it differently needs this updated.
select is(
  (select string_agg(format('%s %s %s using=%s check=%s', policyname, cmd, roles, qual, with_check), E'\n' order by policyname)
     from pg_policies where schemaname = 'public' and tablename = 'lesson_progress'),
  concat_ws(E'\n',
    'delete own DELETE {authenticated} using=(( SELECT auth.uid() AS uid) = user_id) check=',
    'insert own INSERT {authenticated} using= check=(( SELECT auth.uid() AS uid) = user_id)',
    'select own SELECT {authenticated} using=(( SELECT auth.uid() AS uid) = user_id) check='),
  'lesson_progress policies are exactly the three own-row policies for authenticated'
);

-- The shape of a lesson id, checked as postgres so only the constraint speaks.
select throws_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', 'Not A Lesson') $$,
  '23514', null, 'a lesson id with capitals or spaces is refused'
);
select throws_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', '') $$,
  '23514', null, 'an empty lesson id is refused'
);
select throws_ok(
  format($$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', %L) $$, repeat('a', 65)),
  '23514', null, 'a lesson id over 64 characters is refused'
);

-- Digits are allowed, so a lesson such as "spreads-2" needs no migration.
select lives_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('22222222-2222-2222-2222-222222222222', 'spreads-2') $$,
  'a lesson id with a digit is accepted'
);

-- Signed-out visitor (anon role, no JWT subject).
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
-- anon holds no privileges on the table, so a read is refused outright.
select throws_ok($$ select lesson_id from public.lesson_progress $$, '42501', null, 'anon cannot read progress');
select throws_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', 'reading-one-card') $$,
  '42501', null, 'anon cannot mark a lesson'
);
reset role;

-- Signed in as user A.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select results_eq(
  $$ select lesson_id from public.lesson_progress $$,
  $$ values ('what-tarot-is'::text) $$,
  'A sees only their own progress'
);
select lives_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', 'reading-one-card') $$,
  'A can mark a lesson'
);
select lives_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', 'reading-one-card')
     on conflict do nothing $$,
  'A can mark the same lesson again without an error (ignore duplicates)'
);
select throws_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('22222222-2222-2222-2222-222222222222', 'reading-one-card') $$,
  '42501', null, 'A cannot mark a lesson as B'
);
-- authenticated has no UPDATE privilege, so an update is refused before RLS.
select throws_ok(
  $$ update public.lesson_progress set lesson_id = 'changed' $$,
  '42501', null, 'A cannot update any row'
);
select is_empty(
  $$ delete from public.lesson_progress where user_id = '22222222-2222-2222-2222-222222222222' returning lesson_id $$,
  'A cannot delete B''s progress (hidden by the select policy)'
);
select isnt_empty(
  $$ delete from public.lesson_progress where lesson_id = 'reading-one-card' returning lesson_id $$,
  'A can unmark their own lesson'
);

-- The limit: a reader keeps at most 100 rows, and the time is the database's.
-- As postgres, A gets 99 rows; as A, the 100th is allowed and the 101st is
-- refused with PT409.
reset role;
insert into public.lesson_progress (user_id, lesson_id)
select '11111111-1111-1111-1111-111111111111', 'lesson-' || translate(n::text, '0123456789', 'abcdefghij')
from generate_series(1, 98) as n;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);
select lives_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', 'one-more') $$,
  'A can keep 100 marked lessons'
);
select throws_ok(
  $$ insert into public.lesson_progress (user_id, lesson_id) values ('11111111-1111-1111-1111-111111111111', 'and-another') $$,
  'PT409', 'Too many lessons marked as done', 'A cannot keep more than 100 marked lessons'
);

select * from finish();
rollback;
