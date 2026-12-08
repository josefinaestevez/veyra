-- The database enforces the shape of a reading, since a signed-in reader can
-- insert straight through the Supabase API, past the app's validation (#142).
--
-- `not valid`: only new rows are checked, so the 1- and 2-card readings saved
-- before #140 stay. `case`, because Postgres may evaluate `and` in any order,
-- and jsonb_array_length on a non-array raises instead of failing the check.
alter table public.readings
  -- 1 to 3 cards (the app saves 3). Each card is stored with the deck's data;
  -- the three largest come to 777 bytes, so 4 KB leaves room for more text.
  add constraint readings_drawn_cards_shape check (
    case when jsonb_typeof(drawn_cards) = 'array'
      then jsonb_array_length(drawn_cards) between 1 and 3
        and octet_length(drawn_cards::text) <= 4096
      else false end
  ) not valid,
  -- The app's largest reading is 32 strings of 4,000 UTF-16 code units
  -- (src/lib/schemas.ts): about 384 KB as UTF-8, 768 KB if every character
  -- were a control character JSON escapes as \uXXXX. 1 MiB covers both.
  add constraint readings_reading_shape check (
    case when jsonb_typeof(reading) = 'object'
      then octet_length(reading::text) <= 1048576
      else false end
  ) not valid,
  -- MAX_INPUT_LENGTH in src/lib/schemas.ts.
  add constraint readings_intention_length check (char_length(intention) <= 500) not valid;

-- For signed-in readers (direct inserts included): the database sets the
-- save time, so it can't be backdated, and at most 30 readings an hour are
-- saved. PT429 makes the Supabase API answer 429. The service role and the
-- postgres role (migrations, tests, e2e fixtures) are not limited.
create function public.readings_before_insert() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    new.created_at := now();
    if (
      select count(*) from public.readings
      where user_id = new.user_id and created_at > now() - interval '1 hour'
    ) >= 30 then
      raise exception 'Too many readings saved in the last hour'
        using errcode = 'PT429';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.readings_before_insert() from public, anon, authenticated;

create trigger readings_before_insert
  before insert on public.readings
  for each row execute function public.readings_before_insert();
