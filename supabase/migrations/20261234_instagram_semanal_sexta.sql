-- Instagram: só 4 números (visualizações, interações, atividade do perfil, seguidores), registrados toda sexta-feira.
-- A medição pertence à sexta mais próxima da data (segunda ainda conta para a sexta anterior; terça a quinta, para a sexta seguinte).

-- Primeiro registro: Casa Branca, segunda-feira 30/11/2026 (regularização; conta como a sexta 27/11).
insert into public.boha_ig_weekly(unit, ref_date, followers, views, interactions, profile_visits, note)
values ('cb', date '2026-11-30', 10992, 273807, 1011, 2643, 'Primeiro registro (regularização)')
on conflict (unit, ref_date) do update
  set followers = excluded.followers, views = excluded.views, interactions = excluded.interactions, profile_visits = excluded.profile_visits;

-- Quem já foi avisado de cada sexta (um aviso no dia e outro se passar do dia)
create table if not exists public.boha_ig_notified (
  email text not null,
  slot date not null,
  kind text not null check (kind in ('sexta','atraso')),
  primary key (email, slot, kind)
);
alter table public.boha_ig_notified enable row level security;
revoke all on public.boha_ig_notified from anon, authenticated;

-- Aviso no sino: na sexta ("hoje é dia") e depois ("atrasado"), só quando ainda falta alguma unidade da pessoa.
create or replace function public.boha_ig_remind() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(auth.jwt()->>'email');
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  f0 date; k text; late text[]; ins integer;
begin
  if v_email is null or not public.boha_can('instagram') then return 0; end if;
  f0 := today - ((extract(dow from today)::int - 5 + 7) % 7);
  k := case when today = f0 then 'sexta' else 'atraso' end;
  select array_agg(case u when 'cb' then 'Casa Branca' when 'te' then 'Santa Tereza' else 'Macedônia' end order by u) into late
  from unnest(array['cb','te','ma']) u
  where public.boha_unit_ok(u)
    and not exists (
      select 1 from public.boha_ig_weekly w
      where w.unit = u and (case
        when ((extract(dow from w.ref_date)::int - 5 + 7) % 7) <= 3 then w.ref_date - ((extract(dow from w.ref_date)::int - 5 + 7) % 7)
        else w.ref_date + (7 - ((extract(dow from w.ref_date)::int - 5 + 7) % 7)) end) = f0);
  if late is null then return 0; end if;
  insert into public.boha_ig_notified(email, slot, kind) values (v_email, f0, k) on conflict do nothing;
  get diagnostics ins = row_count;
  if ins = 0 then return 0; end if;
  insert into public.boha_notices(title, body, module, audience, created_by, to_email)
  values (case k when 'sexta' then 'Hoje é dia de registrar o Instagram' else 'Registro do Instagram atrasado' end,
          'Falta registrar: ' || array_to_string(late, ', ') || ' (semana de sexta ' || to_char(f0, 'DD/MM') || '). São só 4 números.',
          'instagram', null, 'Sistema BOHA', v_email);
  return 1;
end $$;
revoke all on function public.boha_ig_remind() from public, anon;
grant execute on function public.boha_ig_remind() to authenticated;

insert into public.boha_notices(title, body, module, audience, created_by)
select 'Instagram: agora toda sexta, com 4 números',
  'O acompanhamento ficou simples: visualizações, interações, atividade do perfil e seguidores. Registre toda sexta-feira; se passar da semana sem registro, a unidade fica em vermelho.',
  'instagram', array['admin','gerente','marketing'], 'Sistema BOHA'
where not exists (select 1 from public.boha_notices where title = 'Instagram: agora toda sexta, com 4 números');
