-- The journal lists a reader's readings newest first (order by created_at desc,
-- id desc, paged with range), filtered by RLS on user_id. Postgres doesn't index
-- a foreign key, so without this each page scans the whole table (#143).
create index readings_user_created_idx on public.readings (user_id, created_at desc, id desc);

-- (select auth.uid()) runs once per query instead of once per row, as Supabase
-- recommends; `to authenticated` skips the policies entirely for signed-out
-- requests, which can never match a user_id.
drop policy "insert own" on public.readings;
drop policy "select own" on public.readings;
drop policy "delete own" on public.readings;

create policy "insert own" on public.readings for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "select own" on public.readings for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "delete own" on public.readings for delete to authenticated
  using ((select auth.uid()) = user_id);
