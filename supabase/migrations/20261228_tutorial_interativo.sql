-- Tutorial interativo (primeiro acesso): guarda quais tutoriais cada pessoa já viu.
create table if not exists public.boha_tour_seen (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tour    text not null check (char_length(tour) between 1 and 40),
  version int  not null default 1,
  seen_at timestamptz not null default now(),
  primary key (user_id, tour)
);
alter table public.boha_tour_seen enable row level security;
drop policy if exists tour_seen_sel on public.boha_tour_seen;
drop policy if exists tour_seen_ins on public.boha_tour_seen;
drop policy if exists tour_seen_upd on public.boha_tour_seen;
drop policy if exists tour_seen_del on public.boha_tour_seen;
create policy tour_seen_sel on public.boha_tour_seen for select to authenticated using (user_id = auth.uid());
create policy tour_seen_ins on public.boha_tour_seen for insert to authenticated with check (user_id = auth.uid());
create policy tour_seen_upd on public.boha_tour_seen for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy tour_seen_del on public.boha_tour_seen for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.boha_tour_seen to authenticated;
revoke all on public.boha_tour_seen from anon;
