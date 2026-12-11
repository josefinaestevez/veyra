-- The shape checks and the insert limit on public.readings (#142).
-- Run with `npx supabase test db` against a local Supabase (see README).
begin;

create extension if not exists pgtap with schema extensions;

select plan(37);

insert into auth.users (id, email, aud, role)
values
  ('44444444-4444-4444-4444-444444444444', 'd@example.com', 'authenticated', 'authenticated'),
  ('55555555-5555-5555-5555-555555555555', 'e@example.com', 'authenticated', 'authenticated'),
  ('66666666-6666-6666-6666-666666666666', 'f@example.com', 'authenticated', 'authenticated');

-- F already keeps 1,000 readings (saved by the server, which isn't limited).
insert into public.readings (user_id, drawn_cards, reading)
select '66666666-6666-6666-6666-666666666666', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}' from generate_series(1, 1000);

-- The app's largest reading (READING_TEXT_LIMITS in src/lib/schemas.ts), every
-- character '€', 3 bytes in UTF-8, the most a UTF-16 code unit takes.
create function pg_temp.largest() returns jsonb language sql as $$
  select jsonb_build_object(
    'title', repeat('€', 200), 'summary', repeat('€', 1000), 'closing', repeat('€', 500),
    'position_labels', (select jsonb_agg(repeat('€', 100)) from generate_series(1, 5)),
    'interpretations', (select jsonb_agg(jsonb_build_object('short', repeat('€', 500), 'long', repeat('€', 3000))) from generate_series(1, 3)),
    'reflection_questions', (select jsonb_agg(repeat('€', 300)) from generate_series(1, 5)),
    'actions', (select jsonb_agg(repeat('€', 300)) from generate_series(1, 5)))
$$;
grant execute on function pg_temp.largest() to authenticated;

select is(
  (select string_agg(conname || ' ' || convalidated, ', ' order by conname)
     from pg_constraint where conrelid = 'public.readings'::regclass and contype = 'c'),
  'readings_drawn_cards_shape false, readings_intention_length false, readings_reading_shape false',
  'readings has the three shape checks, for new rows only'
);

-- Reader D, as the Supabase API would run their insert.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-4444-444444444444","role":"authenticated"}', true);

create function pg_temp.save(cards text, reading text, intention text default null) returns void
language sql as $$
  insert into public.readings (user_id, intention, drawn_cards, reading)
  values ('44444444-4444-4444-4444-444444444444', intention, cards::jsonb, reading::jsonb)
$$;

select lives_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"},{"card":{"id":"the-magician"},"position":"present"},{"card":{"id":"the-star"},"position":"future"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, 'a 3-card reading is saved');
select lives_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, 'a 1-card reading is saved, like the ones from before #140');
select throws_ok($$ select pg_temp.save('[]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, '23514', null, 'a reading without cards is rejected');
select lives_ok($$ select pg_temp.save('[{"card":{"id":"c1"},"position":"p1"},{"card":{"id":"c2"},"position":"p2"},{"card":{"id":"c3"},"position":"p3"},{"card":{"id":"c4"},"position":"p4"},{"card":{"id":"c5"},"position":"p5"},{"card":{"id":"c6"},"position":"p6"},{"card":{"id":"c7"},"position":"p7"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, 'a 7-card reading is saved');
select throws_ok($$ select pg_temp.save('[{"card":{"id":"c1"},"position":"p1"},{"card":{"id":"c2"},"position":"p2"},{"card":{"id":"c3"},"position":"p3"},{"card":{"id":"c4"},"position":"p4"},{"card":{"id":"c5"},"position":"p5"},{"card":{"id":"c6"},"position":"p6"},{"card":{"id":"c7"},"position":"p7"},{"card":{"id":"c8"},"position":"p8"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, '23514', null, 'a reading with 8 cards is rejected');
select throws_ok($$ select pg_temp.save('[{"card":{"id":"c1"},"position":"p1"},{"card":{"id":"c2"},"position":"p2"},{"card":{"id":"c3"},"position":"p3"},{"card":{"id":"c4"},"position":"p4"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, '23514', null, 'a reading with 4 cards, no spread size, is rejected');
select throws_ok($$ select pg_temp.save('{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, '23514', null, 'cards that are not a list are rejected');
select throws_ok($$ select pg_temp.save('"card"', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, '23514', null, 'cards that are a string are rejected');
select throws_ok($$ select pg_temp.save('[{}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, '23514', null, 'a card without an id or position is rejected');
select throws_ok(
  $$ select pg_temp.save('[{"card":[{"id":"the-fool"}],"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '23514', null, 'a card given as a list is rejected'
);
select throws_ok(
  $$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":["past"]}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '23514', null, 'a position given as a list is rejected'
);
select throws_ok(
  $$ select pg_temp.save('[[{"card":{"id":"a"},"position":"p"},{"card":{"id":"b"},"position":"p"},{"card":{"id":"c"},"position":"p"},{"card":{"id":"d"},"position":"p"}]]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '23514', null, 'cards nested in a list are rejected'
);
select throws_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{}') $$, '23514', null, 'a reading without its fields is rejected');
select throws_ok(
  $$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', ('{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}'::jsonb || '{"position_labels":"x"}')::text) $$,
  '23514', null, 'a reading with a field of the wrong type is rejected'
);
select throws_ok(
  $$ select pg_temp.save('[{"card":{"id":1},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '23514', null, 'a card whose id is not text is rejected'
);
select throws_ok(
  $$ select pg_temp.save('[{"card":{"id":"the-fool"}}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '23514', null, 'a card without a position is rejected'
);
select throws_ok(
  $$ select pg_temp.save(jsonb_build_array(jsonb_build_object('card', jsonb_build_object('id', repeat('x', 5000)), 'position', 'past'))::text, '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  '23514', null, 'one oversized card is rejected'
);
select throws_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '[]') $$, '23514', null, 'a reading that is a list is rejected');
select throws_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '"text"') $$, '23514', null, 'a reading that is a string is rejected');
select lives_ok(
  $$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', pg_temp.largest()::text) $$,
  'the largest reading the app accepts is saved'
);
select throws_ok(
  $$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', ('{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}'::jsonb || jsonb_build_object('title', repeat('x', 65536)))::text) $$,
  '23514', null, 'a reading over 64 KB is rejected'
);
select lives_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}', repeat('é', 500)) $$, 'a 500-character intention is saved');
select throws_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}', repeat('x', 501)) $$, '23514', null, 'a 501-character intention is rejected');

-- The save time is the database's.
select lives_ok(
  $$ insert into public.readings (id, user_id, drawn_cards, reading, created_at)
     values ('dddddddd-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}', '2000-01-01') $$,
  'a reader can send a save time'
);
select is(
  (select created_at from public.readings where id = 'dddddddd-0000-0000-0000-000000000001'),
  now(),
  'but the database replaces it with the time of the save'
);

-- At most 30 saves an hour. Fill D's hour up to 30 (rejected inserts above
-- rolled back, so they didn't count).
select lives_ok(
  $$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') from generate_series(1, 30 - (select count(*)::int from public.readings)) $$,
  'a reader can save 30 readings in an hour'
);
select is((select count(*)::int from public.readings), 30, 'D has 30 readings');
select throws_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, 'PT429', 'Too many readings saved in the last hour', 'the 31st in an hour is rejected with PT429 (HTTP 429)');
select lives_ok($$ delete from public.readings $$, 'D deletes their readings');
select throws_ok($$ select pg_temp.save('[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$, 'PT429', null, 'deleting readings does not free up saves');
select throws_ok($$ select * from private.reading_saves $$, '42501', null, 'a reader cannot read the save log');
select throws_ok($$ select private.record_reading_save() from generate_series(1, 1) $$, 'PT429', null, 'calling the save function directly only counts against the reader');

-- A reader saving for someone else fails row-level security, and the attempt
-- doesn't count against either of them.
select throws_ok(
  $$ insert into public.readings (user_id, drawn_cards, reading) values ('55555555-5555-5555-5555-555555555555', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  'PT429', null, 'D, at the limit, cannot save as E either'
);

-- Another reader is not affected.
select set_config('request.jwt.claims', '{"sub":"55555555-5555-5555-5555-555555555555","role":"authenticated"}', true);
select lives_ok(
  $$ insert into public.readings (user_id, drawn_cards, reading) values ('55555555-5555-5555-5555-555555555555', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  'the limit is per reader'
);

-- At most 1,000 kept readings.
select set_config('request.jwt.claims', '{"sub":"66666666-6666-6666-6666-666666666666","role":"authenticated"}', true);
select throws_ok(
  $$ insert into public.readings (user_id, drawn_cards, reading) values ('66666666-6666-6666-6666-666666666666', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}') $$,
  'PT409', 'The journal is full', 'a reader with 1,000 readings is rejected with PT409 (HTTP 409)'
);

-- The server roles are not limited (migrations, tests, e2e fixtures).
reset role;
select lives_ok(
  $$ insert into public.readings (user_id, drawn_cards, reading)
     select '44444444-4444-4444-4444-444444444444', '[{"card":{"id":"the-fool"},"position":"past"}]', '{"title":"t","summary":"s","closing":"c","position_labels":[],"interpretations":[],"reflection_questions":[],"actions":[]}' from generate_series(1, 5) $$,
  'the postgres role is not limited'
);

select * from finish();
rollback;
