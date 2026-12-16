-- Correção da duplicação no relatório de tutoriais assistidos.
-- Pessoas com perfil Dono apareciam 3 vezes na lista do Tutorial do gerente
-- (uma por unidade). A lista passa a ter uma linha por pessoa por tutorial:
-- os acessos são deduplicados por e-mail antes de cruzar com os tutoriais, e
-- as visualizações são agregadas por e-mail + tutorial.
-- Idempotente: pode colar no SQL Editor do Supabase e executar mais de uma vez.

create or replace function public.boha_tutorial_report()
returns table(email text, name text, role text, unit text, tutorial_id text, concluido boolean, assistido_em timestamptz, abriu boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.boha_role() not in ('admin','marketing') then
    raise exception 'Só administrador ou marketing podem ver o relatório de tutoriais.' using errcode = '42501';
  end if;
  return query
  with people as (
    -- Uma linha por pessoa: quem enxerga várias unidades (ex.: dono) pode ter
    -- mais de um registro de acesso, mas entra uma vez só no relatório.
    select distinct on (lower(a.email))
           lower(a.email) as email, a.name, a.role,
           case when a.role in ('admin','dono') then null else a.unit end as unit
    from public.boha_access a
    where a.role in ('admin','dono','gerente','marketing','recepcao')
    order by lower(a.email), a.unit nulls last
  ),
  views as (
    select lower(v.email) as email, v.tutorial_id,
           bool_or(v.concluido) as concluido,
           max(v.assistido_em) as assistido_em,
           true as abriu
    from public.boha_tutorial_views v
    group by lower(v.email), v.tutorial_id
  )
  select p.email::text,
         coalesce(nullif(trim(p.name), ''), initcap(split_part(p.email, '@', 1)))::text,
         p.role::text, p.unit::text, t.tutorial_id,
         coalesce(v.concluido, false), v.assistido_em, coalesce(v.abriu, false)
  from people p
  cross join (values ('sistema-recepcao'), ('sistema-gerente'), ('sistema-marketing')) as t(tutorial_id)
  left join views v
    on v.email = p.email and v.tutorial_id = t.tutorial_id
  order by p.role, p.name, p.email, t.tutorial_id;
end $$;
revoke all on function public.boha_tutorial_report() from public, anon;
grant execute on function public.boha_tutorial_report() to authenticated;
