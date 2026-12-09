-- Which lessons a signed-in reader has marked as done (#182). One row per
-- lesson and reader; the app reads, adds and removes rows, never edits them.
create table public.lesson_progress (
  user_id      uuid        not null references auth.users(id) on delete cascade,
  lesson_id    text        not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id),
  -- The shape of a lesson id (src/constants/lessons.ts), not the list of
  -- lessons, so adding a lesson needs no migration.
  constraint lesson_progress_lesson_id_shape
    check (lesson_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(lesson_id) <= 64)
);

alter table public.lesson_progress enable row level security;

-- `to authenticated` skips the policies for signed-out (anon) requests, and
-- (select auth.uid()) runs once per query instead of once per row, as in the
-- readings policies (#143). No update policy: a row is added or removed.
create policy "select own" on public.lesson_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "insert own" on public.lesson_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "delete own" on public.lesson_progress for delete to authenticated
  using ((select auth.uid()) = user_id);

-- A signed-in reader can insert straight through the Supabase API, past the
-- app's validation, and the shape check allows any number of distinct ids. So
-- each reader keeps at most 100 rows (the app has a handful of lessons), which
-- bounds what one account can store, as the journal's limits do (#164). The
-- database sets the time, so it can't be backdated. PT409 makes the Supabase
-- API answer 409. The service role and postgres (migrations, tests, e2e
-- fixtures) are not limited.
create function public.lesson_progress_before_insert() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    new.completed_at := now();
    -- A per-reader lock makes parallel inserts wait their turn instead of all
    -- counting the same rows. Counts the reader, not new.user_id: an insert for
    -- someone else fails row-level security anyway.
    perform pg_advisory_xact_lock(hashtextextended('lesson_progress:' || (select auth.uid())::text, 0));
    if (select count(*) from public.lesson_progress where user_id = (select auth.uid())) >= 100 then
      raise exception 'Too many lessons marked as done' using errcode = 'PT409';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.lesson_progress_before_insert() from public, anon, authenticated;

create trigger lesson_progress_before_insert
  before insert on public.lesson_progress
  for each row execute function public.lesson_progress_before_insert();
