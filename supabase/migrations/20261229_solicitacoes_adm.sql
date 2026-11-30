-- Módulo "Solicitações ao ADM": chamados para Financeiro, ADM e RH.
-- Todos os perfis com o módulo podem pedir e acompanhar os PRÓPRIOS chamados.
-- O painel com todos os chamados é de quem está na equipe de atendimento (boha_adm_staff):
--   editor      = atende (responde, muda a situação, atribui)
--   visualizador = só enxerga o painel
-- O administrador é sempre editor. Hoje a Vanessa é a editora e a responsável padrão.
-- Identificação de quem pediu vem do servidor (não dá para falsificar).

create sequence if not exists public.boha_adm_seq;
create table if not exists public.boha_adm_requests (
  id uuid primary key default gen_random_uuid(),
  num integer not null unique default nextval('public.boha_adm_seq'),
  area text not null check (area in ('financeiro','adm','rh')),
  title text not null check (char_length(title) between 3 and 140),
  description text not null default '' check (char_length(description) <= 3000),
  deadline date check (deadline is null or deadline between date '2020-01-01' and date '2100-01-01'),
  urgent boolean not null default false,
  link text check (link is null or (char_length(link) <= 600 and link ~* '^https?://[^[:space:]]+$')),
  unit text check (unit is null or unit in ('cb','te','ma')),
  requester_email text not null check (requester_email = lower(requester_email)),
  requester_name text not null check (char_length(requester_name) <= 80),
  requester_role text not null,
  assignee_email text,
  assignee_name text check (assignee_name is null or char_length(assignee_name) <= 80),
  status text not null default 'nova' check (status in ('nova','andamento','aguardando','concluida','cancelada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  last_activity_at timestamptz not null default now(),
  last_actor text not null default 'requester' check (last_actor in ('requester','staff')),
  requester_seen_at timestamptz default now(),
  staff_seen_at timestamptz
);
create index if not exists boha_adm_requests_req on public.boha_adm_requests(requester_email, created_at desc);
create index if not exists boha_adm_requests_area on public.boha_adm_requests(area, status, deadline);

create table if not exists public.boha_adm_comments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.boha_adm_requests(id) on delete cascade,
  author_email text not null,
  author_name text not null check (char_length(author_name) <= 80),
  author_role text not null,
  kind text not null default 'msg' check (kind in ('msg','entrega','sistema')),
  body text not null default '' check (char_length(body) <= 2000),
  link text check (link is null or (char_length(link) <= 600 and link ~* '^https?://[^[:space:]]+$')),
  created_at timestamptz not null default now()
);
create index if not exists boha_adm_comments_req on public.boha_adm_comments(request_id, created_at);

create table if not exists public.boha_adm_files (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.boha_adm_requests(id) on delete cascade,
  comment_id uuid references public.boha_adm_comments(id) on delete cascade,
  path text not null unique check (path ~ '^[0-9a-f-]{36}/[a-z0-9-]{8,60}\.(jpg|png|webp|pdf|xlsx|docx)$'),
  name text not null check (char_length(name) between 1 and 120),
  mime text not null check (mime in ('image/jpeg','image/png','image/webp','application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  size integer not null check (size between 1 and 10485760),
  created_by text not null,
  created_at timestamptz not null default now()
);
create index if not exists boha_adm_files_req on public.boha_adm_files(request_id);

-- Equipe de atendimento (além do administrador, que é sempre editor).
create table if not exists public.boha_adm_staff (
  email text primary key check (email = lower(email)),
  level text not null check (level in ('viewer','editor')),
  created_at timestamptz not null default now(),
  created_by text
);
-- Quem recebe sozinho os chamados de cada etiqueta.
create table if not exists public.boha_adm_settings (
  area text primary key check (area in ('financeiro','adm','rh')),
  default_assignee text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- funções de permissão
-- 'editor' | 'viewer' | null  (null = só pede e acompanha os próprios chamados)
create or replace function public.boha_adm_level() returns text
language sql stable security definer set search_path = '' as $$
  select case
    when not public.boha_can('adm') then null
    when public.boha_role() = 'admin' then 'editor'
    else (select s.level from public.boha_adm_staff s where s.email = lower(auth.jwt()->>'email'))
  end
$$;
create or replace function public.boha_adm_is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.boha_adm_level() is not null, false) $$;
create or replace function public.boha_adm_is_editor() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.boha_adm_level() = 'editor', false) $$;
create or replace function public.boha_adm_can_access(rid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.boha_can('adm') and exists (
    select 1 from public.boha_adm_requests r
    where r.id = rid and (public.boha_adm_level() is not null or r.requester_email = lower(auth.jwt()->>'email')))
$$;
create or replace function public.boha_adm_path_ok(p text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  return public.boha_adm_can_access(((storage.foldername(p))[1])::uuid);
exception when others then return false;
end $$;
revoke all on function public.boha_adm_level(), public.boha_adm_is_staff(), public.boha_adm_is_editor(), public.boha_adm_can_access(uuid), public.boha_adm_path_ok(text) from public, anon;
grant execute on function public.boha_adm_level(), public.boha_adm_is_staff(), public.boha_adm_is_editor(), public.boha_adm_can_access(uuid), public.boha_adm_path_ok(text) to authenticated;

-- ---------------------------------------------------------------- RLS
alter table public.boha_adm_requests enable row level security;
alter table public.boha_adm_comments enable row level security;
alter table public.boha_adm_files enable row level security;
alter table public.boha_adm_staff enable row level security;
alter table public.boha_adm_settings enable row level security;
revoke all on public.boha_adm_requests, public.boha_adm_comments, public.boha_adm_files, public.boha_adm_staff, public.boha_adm_settings from anon, authenticated;
grant select on public.boha_adm_requests, public.boha_adm_comments to authenticated;
grant select, insert, delete on public.boha_adm_files to authenticated;
-- staff e settings: só pelas funções abaixo (nenhum acesso direto)

drop policy if exists adm_req_read on public.boha_adm_requests;
create policy adm_req_read on public.boha_adm_requests for select to authenticated
  using (public.boha_can('adm') and (public.boha_adm_level() is not null or requester_email = lower(auth.jwt()->>'email')));
drop policy if exists adm_com_read on public.boha_adm_comments;
create policy adm_com_read on public.boha_adm_comments for select to authenticated using (public.boha_adm_can_access(request_id));
drop policy if exists adm_file_read on public.boha_adm_files;
create policy adm_file_read on public.boha_adm_files for select to authenticated using (public.boha_adm_can_access(request_id));
drop policy if exists adm_file_insert on public.boha_adm_files;
create policy adm_file_insert on public.boha_adm_files for insert to authenticated
  with check (created_by = lower(auth.jwt()->>'email') and public.boha_adm_can_access(request_id) and (storage.foldername(path))[1] = request_id::text);
drop policy if exists adm_file_delete on public.boha_adm_files;
create policy adm_file_delete on public.boha_adm_files for delete to authenticated
  using (public.boha_adm_can_access(request_id) and (created_by = lower(auth.jwt()->>'email') or public.boha_adm_is_editor()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('boha-adm','boha-adm',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.wordprocessingml.document']::text[])
on conflict (id) do update set public=false, file_size_limit=10485760, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists adm_obj_read on storage.objects;
create policy adm_obj_read on storage.objects for select to authenticated using (bucket_id='boha-adm' and public.boha_adm_path_ok(name));
drop policy if exists adm_obj_insert on storage.objects;
create policy adm_obj_insert on storage.objects for insert to authenticated with check (bucket_id='boha-adm' and public.boha_adm_path_ok(name));
drop policy if exists adm_obj_delete on storage.objects;
create policy adm_obj_delete on storage.objects for delete to authenticated
  using (bucket_id='boha-adm' and public.boha_adm_path_ok(name) and (owner = auth.uid() or public.boha_adm_is_editor()));

-- ---------------------------------------------------------------- internas
create or replace function public.boha_adm_area_label(a text) returns text language sql immutable as $$
  select case a when 'financeiro' then 'Financeiro' when 'adm' then 'ADM' when 'rh' then 'RH' else a end $$;
create or replace function public.boha_adm_notice(p_title text, p_body text, p_audience text[], p_to text) returns void
language sql security definer set search_path = '' as $$
  insert into public.boha_notices(title, body, module, audience, created_by, to_email)
  values (left(p_title, 120), left(coalesce(p_body,''), 300), 'adm', p_audience, 'Sistema BOHA', p_to)
$$;
-- nome exibido de uma pessoa (a partir do cadastro de acessos)
create or replace function public.boha_adm_name(p_email text) returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(trim(a.name),''), initcap(split_part(a.email,'@',1))) from public.boha_access a where a.email = lower(p_email) $$;
-- pessoa pode atender? (administrador ou editor da equipe, com o módulo liberado para o perfil dela)
create or replace function public.boha_adm_assignable(p_email text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.boha_access a where a.email = lower(p_email)
    and (a.role = 'admin' or (exists (select 1 from public.boha_adm_staff s where s.email = a.email and s.level = 'editor')
      and coalesce((select 'adm' = any(m.modules) from public.boha_role_modules m where m.role = a.role), false)))) $$;
revoke all on function public.boha_adm_area_label(text), public.boha_adm_notice(text,text,text[],text), public.boha_adm_name(text), public.boha_adm_assignable(text) from public, anon, authenticated;

-- atribui e cria a tarefa no "A fazer" de quem vai atender
create or replace function public.boha_adm_do_assign(r public.boha_adm_requests, v_email text, v_by_name text, v_auto boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_nm text := public.boha_adm_name(v_email);
begin
  update public.boha_adm_requests set assignee_email = v_email, assignee_name = v_nm, updated_at = now(), last_activity_at = now(),
    last_actor = 'staff', status = case when status = 'nova' and not v_auto then 'andamento' else status end
  where id = r.id;
  insert into public.boha_adm_comments(request_id,author_email,author_name,author_role,kind,body)
  values (r.id, v_email, 'Sistema', 'sistema', 'sistema', case when v_auto then 'Atribuída automaticamente a ' || v_nm else 'Responsável: ' || v_nm end);
  if r.status not in ('concluida','cancelada') then
    insert into public.boha_tasks(owner, title, notes, due_date, source_ref)
    values (v_email, left('ADM #' || r.num || ' · ' || public.boha_adm_area_label(r.area) || ' — ' || r.title, 200),
      left('Pedido de ' || r.requester_name || coalesce(' (' || public.boha_mkt_unit_label(r.unit) || ')', '') || E'\n' ||
           coalesce('Prazo: ' || to_char(r.deadline, 'DD/MM/YYYY') || E'\n', '') || left(r.description, 600) || E'\n\nAbra: Solicitações ao ADM.', 4000),
      r.deadline, 'adm:' || r.id::text)
    on conflict (owner, source_ref) where source_ref is not null do update set done_at = null, title = excluded.title, due_date = excluded.due_date, notes = excluded.notes;
  end if;
end $$;
revoke all on function public.boha_adm_do_assign(public.boha_adm_requests, text, text, boolean) from public, anon, authenticated;

-- ---------------------------------------------------------------- RPCs
create or replace function public.boha_adm_create(p_area text, p_title text, p_description text, p_deadline date, p_urgent boolean, p_link text, p_unit text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare me record; v_id uuid; v_unit text; v_n integer; r public.boha_adm_requests; v_def text; ed record; v_head text;
begin
  if not public.boha_can('adm') then raise exception 'Seu perfil não tem acesso a este módulo.' using errcode='42501'; end if;
  select * into me from public.boha_mkt_me();
  if me.v_email is null then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if p_area is null or p_area not in ('financeiro','adm','rh') then raise exception 'Marque o assunto: Financeiro, ADM ou RH.'; end if;
  if char_length(trim(coalesce(p_title,''))) < 3 then raise exception 'Escreva um título para o pedido.'; end if;
  select count(*) into v_n from public.boha_adm_requests where requester_email = me.v_email and created_at > now() - interval '1 day';
  if v_n >= 30 then raise exception 'Você já fez muitas solicitações hoje. Fale com o administrativo.'; end if;
  v_unit := coalesce(me.v_unit, case when p_unit in ('cb','te','ma') then p_unit end);
  insert into public.boha_adm_requests(area,title,description,deadline,urgent,link,unit,requester_email,requester_name,requester_role)
  values (p_area, trim(p_title), trim(coalesce(p_description,'')), p_deadline, coalesce(p_urgent,false), nullif(trim(coalesce(p_link,'')),''), v_unit, me.v_email, me.v_name, me.v_role)
  returning id into v_id;
  select * into r from public.boha_adm_requests where id = v_id;
  v_head := 'Nova solicitação · ' || public.boha_adm_area_label(p_area) || case when coalesce(p_urgent,false) then ' (urgente)' else '' end;
  select default_assignee into v_def from public.boha_adm_settings where area = p_area;
  if v_def is not null and public.boha_adm_assignable(v_def) then
    perform public.boha_adm_do_assign(r, v_def, me.v_name, true);
    perform public.boha_adm_notice(v_head, me.v_name || coalesce(' · ' || public.boha_mkt_unit_label(v_unit), '') || ': ' || trim(p_title), null, v_def);
  else
    -- sem responsável padrão: avisa todos os editores e administradores
    for ed in select a.email from public.boha_access a
      where a.role = 'admin' or exists (select 1 from public.boha_adm_staff s where s.email = a.email and s.level = 'editor') loop
      perform public.boha_adm_notice(v_head, me.v_name || coalesce(' · ' || public.boha_mkt_unit_label(v_unit), '') || ': ' || trim(p_title), null, ed.email);
    end loop;
  end if;
  return v_id;
end $$;

create or replace function public.boha_adm_comment(p_id uuid, p_body text, p_link text default null, p_kind text default 'msg')
returns uuid language plpgsql security definer set search_path = '' as $$
declare me record; r public.boha_adm_requests; team boolean; v_id uuid; v_kind text; v_body text;
begin
  if not public.boha_adm_can_access(p_id) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  select * into me from public.boha_mkt_me();
  select * into r from public.boha_adm_requests where id = p_id for update;
  team := public.boha_adm_is_editor();
  if not team and r.requester_email is distinct from me.v_email then raise exception 'Seu acesso a este painel é só de visualização.' using errcode='42501'; end if;
  if r.status = 'cancelada' then raise exception 'Esta solicitação foi cancelada.'; end if;
  v_body := trim(coalesce(p_body,''));
  if v_body = '' and nullif(trim(coalesce(p_link,'')),'') is null then raise exception 'Escreva uma mensagem ou cole um link.'; end if;
  v_kind := case when team and p_kind = 'entrega' then 'entrega' else 'msg' end;
  insert into public.boha_adm_comments(request_id,author_email,author_name,author_role,kind,body,link)
  values (p_id, me.v_email, me.v_name, me.v_role, v_kind, v_body, nullif(trim(coalesce(p_link,'')),'')) returning id into v_id;
  update public.boha_adm_requests set updated_at = now(), last_activity_at = now(), last_actor = case when team then 'staff' else 'requester' end,
    requester_seen_at = case when team then requester_seen_at else now() end,
    staff_seen_at = case when team then now() else staff_seen_at end,
    status = case when not team and status in ('aguardando','concluida') then 'andamento' else status end,
    completed_at = case when not team and status = 'concluida' then null else completed_at end
  where id = p_id;
  if not team and r.status = 'concluida' then
    insert into public.boha_adm_comments(request_id,author_email,author_name,author_role,kind,body) values (p_id, me.v_email, me.v_name, me.v_role, 'sistema', 'Pedido reaberto pelo solicitante.');
    update public.boha_tasks set done_at = null where source_ref = 'adm:' || p_id::text and done_at is not null;
  end if;
  if team then
    perform public.boha_adm_notice(case when v_kind = 'entrega' then 'Resposta final da sua solicitação' else 'Resposta do ' || public.boha_adm_area_label(r.area) end,
      '#' || r.num || ' · ' || r.title || ': ' || left(v_body, 160), null, r.requester_email);
  elsif r.assignee_email is not null then
    perform public.boha_adm_notice('Resposta no pedido #' || r.num, me.v_name || ': ' || left(v_body, 160), null, r.assignee_email);
  end if;
  return v_id;
end $$;

create or replace function public.boha_adm_set_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare me record; r public.boha_adm_requests; team boolean; lbl text;
begin
  if not public.boha_adm_can_access(p_id) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if p_status is null or p_status not in ('nova','andamento','aguardando','concluida','cancelada') then raise exception 'Status inválido.'; end if;
  select * into me from public.boha_mkt_me();
  select * into r from public.boha_adm_requests where id = p_id for update;
  team := public.boha_adm_is_editor();
  if not team and not (p_status = 'cancelada' and r.requester_email = me.v_email and r.status not in ('concluida','cancelada')) then
    raise exception 'Você só pode cancelar a própria solicitação enquanto ela não foi concluída.' using errcode='42501'; end if;
  if r.status = p_status then return; end if;
  update public.boha_adm_requests set status = p_status, updated_at = now(), last_activity_at = now(),
    last_actor = case when team then 'staff' else 'requester' end,
    completed_at = case when p_status = 'concluida' then now() when p_status in ('nova','andamento','aguardando') then null else completed_at end,
    staff_seen_at = case when team then now() else staff_seen_at end,
    requester_seen_at = case when team then requester_seen_at else now() end
  where id = p_id;
  lbl := case p_status when 'nova' then 'Nova' when 'andamento' then 'Em andamento' when 'aguardando' then 'Aguardando o solicitante' when 'concluida' then 'Concluída' else 'Cancelada' end;
  insert into public.boha_adm_comments(request_id,author_email,author_name,author_role,kind,body) values (p_id, me.v_email, me.v_name, me.v_role, 'sistema', 'Status: ' || lbl);
  if p_status in ('concluida','cancelada') then
    update public.boha_tasks set done_at = coalesce(done_at, now()) where source_ref = 'adm:' || p_id::text;
  elsif r.status in ('concluida','cancelada') then
    update public.boha_tasks set done_at = null where source_ref = 'adm:' || p_id::text;
  end if;
  if team and p_status in ('andamento','aguardando','concluida') then
    perform public.boha_adm_notice(case p_status when 'andamento' then 'Sua solicitação está em andamento' when 'aguardando' then 'Precisamos de uma informação sua' else 'Sua solicitação foi concluída' end,
      '#' || r.num || ' · ' || r.title, null, r.requester_email);
  end if;
end $$;

create or replace function public.boha_adm_assign(p_id uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare me record; r public.boha_adm_requests; v_email text := nullif(lower(trim(coalesce(p_email,''))),'');
begin
  if not public.boha_adm_is_editor() then raise exception 'Só quem atende pode atribuir.' using errcode='42501'; end if;
  select * into me from public.boha_mkt_me();
  select * into r from public.boha_adm_requests where id = p_id for update;
  if not found then raise exception 'Solicitação não encontrada.'; end if;
  if v_email is not null and not public.boha_adm_assignable(v_email) then raise exception 'Essa pessoa não está na equipe de atendimento.'; end if;
  if r.assignee_email is distinct from v_email then
    if r.assignee_email is not null then
      update public.boha_tasks set done_at = coalesce(done_at, now()) where owner = r.assignee_email and source_ref = 'adm:' || p_id::text;
    end if;
    if v_email is null then
      update public.boha_adm_requests set assignee_email = null, assignee_name = null, updated_at = now(), last_activity_at = now(), last_actor = 'staff' where id = p_id;
      insert into public.boha_adm_comments(request_id,author_email,author_name,author_role,kind,body) values (p_id, me.v_email, me.v_name, me.v_role, 'sistema', 'Responsável removido.');
    else
      perform public.boha_adm_do_assign(r, v_email, me.v_name, false);
      perform public.boha_adm_notice('Sua solicitação foi assumida', '#' || r.num || ' · ' || r.title || ' · responsável: ' || public.boha_adm_name(v_email), null, r.requester_email);
      if v_email <> me.v_email then
        perform public.boha_adm_notice('Solicitação para você · ' || public.boha_adm_area_label(r.area), '#' || r.num || ' · ' || r.title, null, v_email);
      end if;
    end if;
  end if;
end $$;

create or replace function public.boha_adm_seen(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.boha_adm_can_access(p_id) then return; end if;
  if public.boha_adm_is_editor() then update public.boha_adm_requests set staff_seen_at = now() where id = p_id;
  else update public.boha_adm_requests set requester_seen_at = now() where id = p_id and requester_email = lower(auth.jwt()->>'email'); end if;
end $$;

-- Quem pode receber atribuição (editores e administradores com o módulo liberado)
create or replace function public.boha_adm_team() returns table(email text, name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.boha_adm_is_editor() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select a.email::text, public.boha_adm_name(a.email)::text from public.boha_access a where public.boha_adm_assignable(a.email) order by 2;
end $$;

-- Responsável padrão de cada etiqueta (visível para a equipe de atendimento)
create or replace function public.boha_adm_defaults_get() returns table(area text, assignee text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.boha_adm_is_staff() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select a.area::text, s.default_assignee::text from (values ('financeiro'),('adm'),('rh')) as a(area)
    left join public.boha_adm_settings s on s.area = a.area;
end $$;
create or replace function public.boha_adm_default_set(p_area text, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text := nullif(lower(trim(coalesce(p_email,''))),'');
begin
  if not public.boha_is_admin() then raise exception 'Só administradores podem mudar o responsável padrão.' using errcode='42501'; end if;
  if p_area not in ('financeiro','adm','rh') then raise exception 'Etiqueta inválida.'; end if;
  if v_email is not null and not public.boha_adm_assignable(v_email) then raise exception 'Essa pessoa precisa ser editora da equipe de atendimento.'; end if;
  insert into public.boha_adm_settings(area, default_assignee, updated_at) values (p_area, v_email, now())
  on conflict (area) do update set default_assignee = excluded.default_assignee, updated_at = now();
end $$;

-- Equipe de atendimento (só administrador gerencia)
create or replace function public.boha_adm_staff_get() returns table(email text, name text, role text, level text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.boha_is_admin() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select s.email::text, public.boha_adm_name(s.email)::text, coalesce(a.role,'?')::text, s.level::text
    from public.boha_adm_staff s left join public.boha_access a on a.email = s.email order by s.level desc, 2;
end $$;
create or replace function public.boha_adm_candidates() returns table(email text, name text, role text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.boha_is_admin() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select a.email::text, public.boha_adm_name(a.email)::text, a.role::text from public.boha_access a
    where a.role <> 'admin' and not exists (select 1 from public.boha_adm_staff s where s.email = a.email) order by 2;
end $$;
create or replace function public.boha_adm_staff_set(p_email text, p_level text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(trim(coalesce(p_email,'')));
begin
  if not public.boha_is_admin() then raise exception 'Só administradores podem mudar a equipe de atendimento.' using errcode='42501'; end if;
  if not exists (select 1 from public.boha_access a where a.email = v_email) then raise exception 'Pessoa não encontrada nos acessos.'; end if;
  if p_level is null or p_level = '' then
    delete from public.boha_adm_staff where email = v_email;
  elsif p_level in ('viewer','editor') then
    insert into public.boha_adm_staff(email, level, created_by) values (v_email, p_level, lower(auth.jwt()->>'email'))
    on conflict (email) do update set level = excluded.level;
  else raise exception 'Nível inválido.'; end if;
  -- quem deixou de ser editor não pode continuar como responsável padrão
  update public.boha_adm_settings set default_assignee = null, updated_at = now()
   where default_assignee = v_email and not public.boha_adm_assignable(v_email);
end $$;

revoke all on function public.boha_adm_create(text,text,text,date,boolean,text,text), public.boha_adm_comment(uuid,text,text,text), public.boha_adm_set_status(uuid,text),
  public.boha_adm_assign(uuid,text), public.boha_adm_seen(uuid), public.boha_adm_team(), public.boha_adm_defaults_get(), public.boha_adm_default_set(text,text),
  public.boha_adm_staff_get(), public.boha_adm_candidates(), public.boha_adm_staff_set(text,text) from public, anon;
grant execute on function public.boha_adm_create(text,text,text,date,boolean,text,text), public.boha_adm_comment(uuid,text,text,text), public.boha_adm_set_status(uuid,text),
  public.boha_adm_assign(uuid,text), public.boha_adm_seen(uuid), public.boha_adm_team(), public.boha_adm_defaults_get(), public.boha_adm_default_set(text,text),
  public.boha_adm_staff_get(), public.boha_adm_candidates(), public.boha_adm_staff_set(text,text) to authenticated;

-- ---------------------------------------------------------------- liberação do módulo
alter table public.boha_role_modules drop constraint if exists boha_role_modules_valid;
alter table public.boha_role_modules add constraint boha_role_modules_valid
  check (modules <@ array['hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes']::text[]);
create or replace function public.boha_role_modules_save(p_role text, p_modules text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.boha_is_admin() then raise exception 'Só administradores podem editar perfis.' using errcode='42501'; end if;
  if p_role not in ('dono','gerente','marketing','recepcao') then raise exception 'Perfil inválido.'; end if;
  if p_modules is null or exists (select 1 from unnest(p_modules) m where m is null or m not in ('hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes')) then raise exception 'Módulo inválido.'; end if;
  insert into public.boha_role_modules(role,modules,updated_at)
    values (p_role,(select coalesce(array_agg(distinct m),'{}'::text[]) from unnest(p_modules) m),now())
    on conflict (role) do update set modules=excluded.modules,updated_at=now();
end $$;
revoke all on function public.boha_role_modules_save(text,text[]) from public, anon;
grant execute on function public.boha_role_modules_save(text,text[]) to authenticated;
-- todos os perfis podem pedir ao ADM
update public.boha_role_modules set modules = array_append(modules,'adm'), updated_at = now() where not ('adm' = any(modules));

-- Vanessa (gerente da Macedônia) é a editora e a responsável padrão de Financeiro, ADM e RH.
insert into public.boha_adm_staff(email, level, created_by) values ('barbosaboha@gmail.com','editor','sistema')
on conflict (email) do update set level = 'editor';
insert into public.boha_adm_settings(area, default_assignee) values ('financeiro','barbosaboha@gmail.com'),('adm','barbosaboha@gmail.com'),('rh','barbosaboha@gmail.com')
on conflict (area) do nothing;

insert into public.boha_notices(title,body,module,audience,created_by)
select 'Novo: Solicitações ao ADM',
  'Precisa de algo do Financeiro, do ADM ou do RH? Abra uma solicitação, marque o assunto e acompanhe a resposta por aqui.',
  'adm',array['admin','gerente','recepcao','marketing','dono'],'Sistema BOHA'
where not exists (select 1 from public.boha_notices where title='Novo: Solicitações ao ADM');

-- Quem atende cada etiqueta (qualquer pessoa com o módulo vê o nome, para saber para quem o pedido vai)
create or replace function public.boha_adm_who() returns table(area text, name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.boha_can('adm') then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select a.area::text, public.boha_adm_name(s.default_assignee)::text from (values ('financeiro'),('adm'),('rh')) as a(area)
    left join public.boha_adm_settings s on s.area = a.area;
end $$;
revoke all on function public.boha_adm_who() from public, anon;
grant execute on function public.boha_adm_who() to authenticated;
