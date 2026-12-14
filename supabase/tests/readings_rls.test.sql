-- Row-level security tests for public.readings.
-- Run with `npx supabase test db` against a local Supabase (see README).
begin;

create extension if not exists pgtap with schema extensions;

select plan(27);

-- Fixtures, created as the postgres superuser (bypasses RLS).
insert into auth.users (id, email, aud, role)
values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com', 'authenticated', 'authenticated'),
  ('33333333-3333-3333-3333-333333333333', 'c@example.com', 'authenticated', 'authenticated');

insert into public.readings (id, user_id, intention, drawn_cards, reading)
values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'A question', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}'),
  ('bbbbbbbb-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'B question', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}'),
  ('cccccccc-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'C question', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}');

-- Schema guards: RLS stays on and no update policy exists.
select ok(
  (select relrowsecurity from pg_class where oid = 'public.readings'::regclass),
  'row level security is enabled on readings'
);
select is_empty(
  $$ select policyname from pg_policies
     where schemaname = 'public' and tablename = 'readings' and cmd in ('UPDATE', 'ALL') $$,
  'readings has no update or catch-all policy'
);

-- The journal's query (user_id, newest first) has an index, and every policy
-- is for signed-in users and reads auth.uid() once per query (#143).
select is(
  (select indexdef from pg_indexes where schemaname = 'public' and indexname = 'readings_user_created_idx'),
  'CREATE INDEX readings_user_created_idx ON public.readings USING btree (user_id, created_at DESC, id DESC)',
  'readings has the journal index on (user_id, created_at desc, id desc)'
);
-- Compares the text Postgres prints for each policy on purpose: it pins the
-- exact rule. A Postgres upgrade that prints it differently needs this updated.
select is(
  (select string_agg(format('%s %s %s using=%s check=%s', policyname, cmd, roles, qual, with_check), E'\n' order by policyname)
     from pg_policies where schemaname = 'public' and tablename = 'readings'),
  concat_ws(E'\n',
    'delete own DELETE {authenticated} using=(( SELECT auth.uid() AS uid) = user_id) check=',
    'insert own INSERT {authenticated} using= check=(( SELECT auth.uid() AS uid) = user_id)',
    'select own SELECT {authenticated} using=(( SELECT auth.uid() AS uid) = user_id) check='),
  'readings policies are exactly the three own-row policies for authenticated'
);

-- Table privileges (#254): exactly what the app does, nothing for anon.
select is(
  (select string_agg(privilege_type, ',' order by privilege_type)
     from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'readings' and grantee = 'authenticated'),
  'DELETE,INSERT,SELECT',
  'authenticated can select, insert and delete readings, and nothing else'
);
select is(
  (select string_agg(privilege_type, ',' order by privilege_type)
     from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'readings' and grantee = 'service_role'),
  'DELETE,INSERT,SELECT,UPDATE',
  'service_role (e2e fixtures) can select, insert, update and delete readings, and nothing else'
);
select is_empty(
  $$ select privilege_type from information_schema.role_table_grants
     where table_schema = 'public' and table_name = 'readings' and grantee = 'anon' $$,
  'anon has no privileges on readings'
);

-- Signed-out visitor (anon role, no JWT subject).
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select throws_ok($$ select id from public.readings $$, '42501', null, 'anon cannot read readings');
select throws_ok(
  $$ insert into public.readings (user_id, drawn_cards, reading)
     values ('11111111-1111-1111-1111-111111111111', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '42501',
  null,
  'anon cannot insert a reading'
);
-- anon has no privileges on readings (#254), so even an unfiltered delete is
-- refused before row-level security. User C's delete below covers the delete
-- policy itself.
select throws_ok($$ delete from public.readings $$, '42501', null, 'anon cannot delete readings');
reset role;
select is((select count(*)::int from public.readings), 3, 'anon''s delete removed nothing');

-- Signed in as user A.
reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',
  true
);

select results_eq(
  $$ select id from public.readings $$,
  $$ values ('aaaaaaaa-0000-0000-0000-000000000001'::uuid) $$,
  'A sees only their own readings'
);
select is_empty(
  $$ select id from public.readings where user_id = '22222222-2222-2222-2222-222222222222' $$,
  'A cannot select B''s readings even when filtering by B''s user_id'
);
select lives_ok(
  $$ insert into public.readings (id, user_id, drawn_cards, reading)
     values ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  'A can insert a reading for themselves'
);
select throws_ok(
  $$ insert into public.readings (user_id, drawn_cards, reading)
     values ('22222222-2222-2222-2222-222222222222', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '42501',
  null,
  'A cannot insert a reading as B'
);
-- No UPDATE privilege (#254), so an update is refused before row-level security.
select throws_ok(
  $$ update public.readings set intention = 'changed' $$,
  '42501',
  null,
  'A cannot update any reading, including their own'
);
select throws_ok(
  $$ update public.readings set user_id = '11111111-1111-1111-1111-111111111111'
     where id = 'bbbbbbbb-0000-0000-0000-000000000001' $$,
  '42501',
  null,
  'A cannot take over B''s reading'
);
select is_empty(
  $$ delete from public.readings where id = 'bbbbbbbb-0000-0000-0000-000000000001' returning id $$,
  'A cannot target B''s reading for deletion (hidden by the select policy)'
);
-- isnt_empty rather than results_eq: results_eq opens a cursor, which DML can't use.
select isnt_empty(
  $$ delete from public.readings where id = 'aaaaaaaa-0000-0000-0000-000000000002' returning id $$,
  'A can delete their own reading'
);

-- Signed in as user B.
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',
  true
);

select results_eq(
  $$ select id from public.readings $$,
  $$ values ('bbbbbbbb-0000-0000-0000-000000000001'::uuid) $$,
  'B sees only their own readings'
);
select is_empty(
  $$ delete from public.readings where id = 'aaaaaaaa-0000-0000-0000-000000000001' returning id $$,
  'B cannot target A''s reading for deletion (hidden by the select policy)'
);

-- Signed in as user C, who deletes without a filter: only C's row may go.
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}',
  true
);
select lives_ok($$ delete from public.readings $$, 'C can run an unfiltered delete');

-- Back to the superuser to check nothing was changed behind RLS.
reset role;

select results_eq(
  $$ select id from public.readings order by id $$,
  $$ values ('aaaaaaaa-0000-0000-0000-000000000001'::uuid), ('bbbbbbbb-0000-0000-0000-000000000001'::uuid) $$,
  'only A''s extra reading and C''s own reading were deleted'
);
select is(
  (select intention from public.readings where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'A question',
  'A''s reading was not updated'
);
select is(
  (select intention from public.readings where id = 'bbbbbbbb-0000-0000-0000-000000000001'),
  'B question',
  'B''s reading was not updated'
);
select is(
  (select user_id from public.readings where id = 'bbbbbbbb-0000-0000-0000-000000000001'),
  '22222222-2222-2222-2222-222222222222'::uuid,
  'B''s reading still belongs to B'
);
select is(
  (select count(*)::int from public.readings where user_id = '22222222-2222-2222-2222-222222222222'),
  1,
  'B''s reading was not deleted by anyone else'
);

select * from finish();
rollback;
