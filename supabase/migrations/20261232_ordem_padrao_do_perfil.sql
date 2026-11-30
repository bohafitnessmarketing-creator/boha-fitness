-- Além de quais áreas ficam escondidas, o administrador também salva a ORDEM padrão dos cartões de cada perfil.
alter table public.boha_role_hidden add column if not exists ord text[];
drop function if exists public.boha_role_hidden_save(text, text[]);
create or replace function public.boha_role_hidden_save(p_role text, p_hidden text[], p_order text[] default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_valid text[] := array['hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes','acessos'];
begin
  if not public.boha_is_admin() then raise exception 'Só administradores podem definir as áreas à vista.' using errcode='42501'; end if;
  if p_role is null or p_role not in ('admin','dono','gerente','marketing','recepcao') then raise exception 'Perfil inválido.'; end if;
  if p_hidden is null then
    delete from public.boha_role_hidden where role = p_role; return;
  end if;
  if exists (select 1 from unnest(p_hidden) m where m is null or not (m = any(v_valid))) then raise exception 'Módulo inválido.'; end if;
  if p_order is not null and exists (select 1 from unnest(p_order) m where m is null or not (m = any(v_valid))) then raise exception 'Módulo inválido na ordem.'; end if;
  insert into public.boha_role_hidden(role, hidden, ord, updated_at, updated_by)
  values (p_role, (select coalesce(array_agg(distinct m), '{}'::text[]) from unnest(p_hidden) m),
          (select array_agg(m order by n) from (select distinct on (m) m, n from unnest(p_order) with ordinality as t(m, n) order by m, n) x),
          now(), lower(auth.jwt()->>'email'))
  on conflict (role) do update set hidden = excluded.hidden, ord = excluded.ord, updated_at = now(), updated_by = excluded.updated_by;
end $$;
revoke all on function public.boha_role_hidden_save(text,text[],text[]) from public, anon;
grant execute on function public.boha_role_hidden_save(text,text[],text[]) to authenticated;
