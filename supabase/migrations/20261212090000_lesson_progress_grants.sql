-- Lesson progress failed to load in production: "permission denied for table
-- lesson_progress" (the Supabase API answered 403). The hosted project no
-- longer grants table privileges to the API roles when a table is created in
-- public, so authenticated had no SELECT, INSERT or DELETE and the row-level
-- security policies were never reached. The local stack still grants them by
-- default, which is why the database tests and e2e passed.
--
-- Grant exactly what the app does (read, add, remove; never update) on every
-- stack, instead of relying on either default. anon gets nothing: the policies
-- are for authenticated only. service_role is used by the e2e fixtures.
revoke all on table public.lesson_progress from anon, authenticated, service_role;
grant select, insert, delete on table public.lesson_progress to authenticated;
grant select, insert, delete on table public.lesson_progress to service_role;
