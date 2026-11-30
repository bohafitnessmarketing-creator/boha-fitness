-- Quais áreas ficam escondidas na tela inicial de cada perfil (o resto fica sempre à vista).
-- Só o administrador define; vale para todas as pessoas do perfil. Sem linha = padrão do sistema.
create table if not exists public.boha_role_hidden (
  role text primary key check (role in ('admin','dono','gerente','marketing','recepcao')),
  hidden text[] not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by text
);
alter table public.boha_role_hidden enable row level security;
revoke all on public.boha_role_hidden from anon, authenticated;
grant select on public.boha_role_hidden to authenticated;
drop policy if exists role_hidden_read on public.boha_role_hidden;
create policy role_hidden_read on public.boha_role_hidden for select to authenticated using (public.boha_role() is not null);

create or replace function public.boha_role_hidden_save(p_role text, p_hidden text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.boha_is_admin() then raise exception 'Só administradores podem definir as áreas à vista.' using errcode='42501'; end if;
  if p_role is null or p_role not in ('admin','dono','gerente','marketing','recepcao') then raise exception 'Perfil inválido.'; end if;
  if p_hidden is null then
    delete from public.boha_role_hidden where role = p_role; return;
  end if;
  if exists (select 1 from unnest(p_hidden) m where m is null or m not in ('hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes','acessos')) then
    raise exception 'Módulo inválido.'; end if;
  insert into public.boha_role_hidden(role, hidden, updated_at, updated_by)
  values (p_role, (select coalesce(array_agg(distinct m), '{}'::text[]) from unnest(p_hidden) m), now(), lower(auth.jwt()->>'email'))
  on conflict (role) do update set hidden = excluded.hidden, updated_at = now(), updated_by = excluded.updated_by;
end $$;
revoke all on function public.boha_role_hidden_save(text,text[]) from public, anon;
grant execute on function public.boha_role_hidden_save(text,text[]) to authenticated;
