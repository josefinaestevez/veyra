-- The database enforces the shape of a reading, since a signed-in reader can
-- insert straight through the Supabase API, past the app's validation (#142).
--
-- `not valid`: only new rows are checked, so the 1- and 2-card readings saved
-- before #140 stay. `case`, because Postgres may evaluate `and` in any order,
-- and jsonb_array_length on a non-array raises instead of failing the check.
alter table public.readings
  -- 1 to 3 cards (the app saves 3), each with the card's id and its position,
  -- which the journal reads. Each is stored with the deck's data; the three
  -- largest come to 777 bytes, so 4 KB leaves room for more text.
  add constraint readings_drawn_cards_shape check (
    case when jsonb_typeof(drawn_cards) = 'array'
      then jsonb_array_length(drawn_cards) between 1 and 3
        and octet_length(drawn_cards::text) <= 4096
        -- strict: every element an object, so a list nested in the list fails.
        and not jsonb_path_exists(drawn_cards, 'strict $[*] ? (@.type() != "object")')
        -- type() doesn't unwrap arrays, so a card, id or position given as a
        -- list fails.
        and not jsonb_path_exists(drawn_cards,
          '$[*] ? (!(@.card.type() == "object"
                     && @.card.id.type() == "string" && @.position.type() == "string"))')
      else false end
  ) not valid,
  -- The fields the journal reads, with their types, and at most 64 KB: the
  -- app's largest reading is about 47 KB (READING_TEXT_LIMITS in
  -- src/lib/schemas.ts, #165, which also drops the control characters JSON
  -- would escape to 6 bytes).
  add constraint readings_reading_shape check (
    -- coalesce: a missing field gives null, which a check would let through.
    case when jsonb_typeof(reading) = 'object'
      then coalesce(
        jsonb_typeof(reading -> 'title') = 'string'
        and jsonb_typeof(reading -> 'summary') = 'string'
        and jsonb_typeof(reading -> 'closing') = 'string'
        and jsonb_typeof(reading -> 'position_labels') = 'array'
        and jsonb_typeof(reading -> 'interpretations') = 'array'
        and jsonb_typeof(reading -> 'reflection_questions') = 'array'
        and jsonb_typeof(reading -> 'actions') = 'array'
        and octet_length(reading::text) <= 65536, false)
      else false end
  ) not valid,
  -- MAX_INPUT_LENGTH in src/lib/schemas.ts.
  add constraint readings_intention_length check (char_length(intention) <= 500) not valid;

-- Saves by signed-in readers (direct inserts included) are limited to 30 an
-- hour and 1,000 kept readings each, about 68 MB per account at most. That
-- bounds what one account can store; many accounts are a sign-up question.
-- The hourly count comes from a log the reader can't see or delete from, so
-- deleting readings doesn't free up saves, and a per-reader lock makes
-- parallel saves wait their turn instead of all counting the same rows.
create schema if not exists private;

create table private.reading_saves (
  user_id  uuid        not null references auth.users (id) on delete cascade,
  saved_at timestamptz not null default now()
);
create index reading_saves_user_saved_idx on private.reading_saves (user_id, saved_at);
alter table private.reading_saves enable row level security;

-- Runs as its owner, to use the log; private isn't exposed by the Supabase API.
-- Always counts against the signed-in reader, whoever calls it.
create function private.record_reading_save() returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  reader uuid := (select auth.uid());
begin
  if reader is null then
    raise exception 'Saving a reading needs a signed-in reader' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('reading_saves:' || reader::text, 0));
  delete from private.reading_saves where user_id = reader and saved_at <= now() - interval '1 hour';
  if (select count(*) from private.reading_saves where user_id = reader) >= 30 then
    raise exception 'Too many readings saved in the last hour' using errcode = 'PT429';
  end if;
  if (select count(*) from public.readings where user_id = reader) >= 1000 then
    raise exception 'The journal is full' using errcode = 'PT409';
  end if;
  insert into private.reading_saves (user_id) values (reader);
end;
$$;

revoke all on function private.record_reading_save() from public;
grant usage on schema private to authenticated;
grant execute on function private.record_reading_save() to authenticated;

-- For signed-in readers only: the database sets the save time, so it can't be
-- backdated, and the limits above apply. PT429 and PT409 make the Supabase API
-- answer 429 and 409. The service role and postgres (migrations, tests, e2e
-- fixtures) are not limited.
create function public.readings_before_insert() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    new.created_at := now();
    -- Counts against the reader, not new.user_id: an insert for someone else
    -- fails row-level security anyway, and must not count against them.
    perform private.record_reading_save();
  end if;
  return new;
end;
$$;

revoke execute on function public.readings_before_insert() from public, anon, authenticated;

create trigger readings_before_insert
  before insert on public.readings
  for each row execute function public.readings_before_insert();
