create table public.readings (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        references auth.users(id) on delete cascade not null,
  created_at  timestamptz default now() not null,
  intention   text,
  drawn_cards jsonb       not null,
  reading     jsonb       not null
);

alter table public.readings enable row level security;

create policy "insert own" on public.readings for insert with check (auth.uid() = user_id);
create policy "select own" on public.readings for select using (auth.uid() = user_id);
create policy "delete own" on public.readings for delete using (auth.uid() = user_id);
