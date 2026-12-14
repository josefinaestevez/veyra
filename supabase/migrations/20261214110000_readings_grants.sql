-- readings kept the privileges the project granted by default when it was
-- created: every privilege to anon and authenticated, TRUNCATE and UPDATE
-- included (#254). Row-level security keeps rows private, but TRUNCATE is not
-- subject to it, and no policy allows UPDATE.
--
-- Grant exactly what the app does (read, add, remove; never update), as
-- lesson_progress does since #242. anon gets nothing: the policies are for
-- authenticated only. service_role is used by the e2e fixtures. Deleting an
-- account still removes its readings: the foreign key's cascade runs as the
-- table's owner.
revoke all on table public.readings from anon, authenticated, service_role;
grant select, insert, delete on table public.readings to authenticated;
grant select, insert, delete on table public.readings to service_role;
