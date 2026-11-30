-- Primeiro registro da Macedônia (segunda 30/11/2026, regularização; conta como a sexta 27/11).
insert into public.boha_ig_weekly(unit, ref_date, followers, views, interactions, profile_visits, note)
values ('ma', date '2026-11-30', 1520, 84190, 447, 1276, 'Primeiro registro (regularização)')
on conflict (unit, ref_date) do update
  set followers = excluded.followers, views = excluded.views, interactions = excluded.interactions, profile_visits = excluded.profile_visits;
