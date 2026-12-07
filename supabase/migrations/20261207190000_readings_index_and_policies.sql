-- The journal lists a reader's readings newest first (order by created_at desc,
-- id desc, paged with range), filtered by RLS on user_id. Postgres doesn't index
-- a foreign key, so without this each page scans the whole table (#143).
-- Not `concurrently`: the table is small, so the brief write lock is fine.
create index readings_user_created_idx on public.readings (user_id, created_at desc, id desc);

-- (select auth.uid()) runs once per query instead of once per row, as Supabase
-- recommends. `to authenticated` skips the policies for signed-out (anon)
-- requests, which can never match a user_id. Alter, not drop and create, so the
-- table is never without its policies.
alter policy "insert own" on public.readings to authenticated
  with check ((select auth.uid()) = user_id);
alter policy "select own" on public.readings to authenticated
  using ((select auth.uid()) = user_id);
alter policy "delete own" on public.readings to authenticated
  using ((select auth.uid()) = user_id);
