-- Registro de quem assistiu aos tutoriais da área Manuais.
-- Cada pessoa grava a própria visualização (abriu / concluiu); administrador e
-- marketing leem todas para o relatório de cobrança (quem já viu x quem falta).
-- A conclusão é gravada pela tela quando o vídeo termina (evento ended do
-- player nativo) ou pelo botão "Marcar como assistido".

create table if not exists public.boha_tutorial_views (
  user_id uuid not null default auth.uid(),
  email text not null default lower(auth.jwt()->>'email'),
  tutorial_id text not null check (tutorial_id in ('sistema-recepcao','sistema-gerente','sistema-marketing')),
  concluido boolean not null default false,
  assistido_em timestamptz,               -- quando concluiu (null = só abriu)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, tutorial_id)
);
create index if not exists boha_tutorial_views_email on public.boha_tutorial_views(email, tutorial_id);

alter table public.boha_tutorial_views enable row level security;
revoke all on public.boha_tutorial_views from anon, authenticated;
grant select, insert, update on public.boha_tutorial_views to authenticated;

-- Ler: a própria visualização; administrador e marketing leem todas (relatório).
drop policy if exists tutorial_views_read on public.boha_tutorial_views;
create policy tutorial_views_read on public.boha_tutorial_views for select to authenticated
  using (user_id = auth.uid() or public.boha_role() in ('admin','marketing'));

-- Gravar: só a própria, e o e-mail tem que ser o do login (não dá para marcar por outra pessoa).
drop policy if exists tutorial_views_insert on public.boha_tutorial_views;
create policy tutorial_views_insert on public.boha_tutorial_views for insert to authenticated
  with check (user_id = auth.uid() and email = lower(auth.jwt()->>'email'));

drop policy if exists tutorial_views_update on public.boha_tutorial_views;
create policy tutorial_views_update on public.boha_tutorial_views for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and email = lower(auth.jwt()->>'email'));

-- Relatório para administrador/marketing: cruza as pessoas com acesso
-- (recepção, gerente, marketing, dono e admin) com os 3 tutoriais,
-- devolvendo quem concluiu, quem só abriu e quem ainda não viu.
-- É a fonte da cobrança por e-mail: quem tem concluido = true não recebe mais.
drop function if exists public.boha_tutorial_report();
create function public.boha_tutorial_report()
returns table(email text, name text, role text, unit text, tutorial_id text, concluido boolean, assistido_em timestamptz, abriu boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.boha_role() not in ('admin','marketing') then
    raise exception 'Só administrador ou marketing podem ver o relatório de tutoriais.' using errcode = '42501';
  end if;
  return query
  select a.email::text,
         coalesce(nullif(trim(a.name), ''), initcap(split_part(a.email, '@', 1)))::text,
         a.role::text, a.unit::text, t.tutorial_id,
         coalesce(v.concluido, false), v.assistido_em, (v.user_id is not null)
  from public.boha_access a
  cross join (values ('sistema-recepcao'), ('sistema-gerente'), ('sistema-marketing')) as t(tutorial_id)
  left join public.boha_tutorial_views v
    on v.email = a.email and v.tutorial_id = t.tutorial_id
  where a.role in ('admin','dono','gerente','marketing','recepcao')
  order by a.role, a.name, a.email, t.tutorial_id;
end $$;
revoke all on function public.boha_tutorial_report() from public, anon;
grant execute on function public.boha_tutorial_report() to authenticated;
