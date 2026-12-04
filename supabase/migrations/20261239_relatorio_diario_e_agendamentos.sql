-- Relatório diário da recepção (contratos, avaliações, indicações) + Agendamentos (calendário do mês).
-- Quatro módulos: relatorio (recepção preenche), relcentral (gerente analisa), agenda (calendário) e agcentral (gerente).
-- Regras: cada recepcionista só edita o que ela mesma registrou; as colegas da mesma unidade veem tudo para se acompanharem.

-- ============ acesso ============
create or replace function public.boha_rd_ok() returns boolean language sql stable security definer set search_path = '' as $$
  select public.boha_can('relatorio') and public.boha_role() in ('recepcao','gerente','admin') $$;
create or replace function public.boha_rdc_ok() returns boolean language sql stable security definer set search_path = '' as $$
  select public.boha_can('relcentral') and public.boha_role() in ('gerente','dono','admin') $$;
create or replace function public.boha_ag_ok() returns boolean language sql stable security definer set search_path = '' as $$
  select public.boha_can('agenda') and public.boha_role() in ('recepcao','gerente','admin') $$;
create or replace function public.boha_agc_ok() returns boolean language sql stable security definer set search_path = '' as $$
  select public.boha_can('agcentral') and public.boha_role() in ('gerente','dono','admin') $$;
revoke all on function public.boha_rd_ok(), public.boha_rdc_ok(), public.boha_ag_ok(), public.boha_agc_ok() from public, anon;
grant execute on function public.boha_rd_ok(), public.boha_rdc_ok(), public.boha_ag_ok(), public.boha_agc_ok() to authenticated;

-- ============ relatório diário ============
create table if not exists public.boha_rd_entries (
  id uuid primary key default gen_random_uuid(),
  unit text not null check (unit in ('cb','te','ma')),
  entry_date date not null check (entry_date between date '2020-01-01' and date '2100-01-01'),
  kind text not null check (kind in ('contrato','avaliacao','indicacao')),
  member_id text not null check (char_length(member_id) between 1 and 40),     -- ID do aluno (ou de quem indicou)
  member_name text not null check (char_length(member_name) between 1 and 120), -- nome do aluno (ou de quem indicou)
  phone text check (phone is null or char_length(phone) <= 30),
  age integer check (age is null or age between 1 and 120),
  is_rematricula boolean not null default false,
  old_plan text check (old_plan is null or char_length(old_plan) <= 120),
  stop_reason text check (stop_reason is null or char_length(stop_reason) <= 300),
  is_ex_aluno boolean,
  source text check (source is null or char_length(source) <= 80),              -- por onde conheceu
  evaluator_name text check (evaluator_name is null or char_length(evaluator_name) <= 120),
  referrals jsonb not null default '[]'::jsonb,                                 -- indicados: [{name, phone}]
  created_by text not null,
  created_by_name text check (created_by_name is null or char_length(created_by_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists boha_rd_entries_day on public.boha_rd_entries(unit, entry_date);
create index if not exists boha_rd_entries_who on public.boha_rd_entries(created_by, entry_date);

alter table public.boha_rd_entries enable row level security;
revoke all on public.boha_rd_entries from anon, authenticated;
grant select on public.boha_rd_entries to authenticated;
drop policy if exists rd_read on public.boha_rd_entries;
create policy rd_read on public.boha_rd_entries for select to authenticated using (public.boha_rd_ok() or public.boha_rdc_ok());
drop policy if exists rd_scope on public.boha_rd_entries;
create policy rd_scope on public.boha_rd_entries as restrictive for all to authenticated using (public.boha_unit_ok(unit)) with check (public.boha_unit_ok(unit));

-- lista de quem pode fazer a avaliação física (banco de funcionários da unidade + os da rede toda)
create or replace function public.boha_rd_evaluators(p_unit text) returns table(name text, title text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.boha_rd_ok() or public.boha_rdc_ok()) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if p_unit is null or p_unit not in ('cb','te','ma') or not public.boha_unit_ok(p_unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select e.name, e.title from public.boha_employees e
    where e.status = 'active' and (e.unit = p_unit or e.unit = 'rede') order by e.name;
end $$;
revoke all on function public.boha_rd_evaluators(text) from public, anon;
grant execute on function public.boha_rd_evaluators(text) to authenticated;

create or replace function public.boha_rd_clean_phone(t text) returns text language sql immutable set search_path = '' as $$
  select left(trim(coalesce(t,'')), 30) $$;

create or replace function public.boha_rd_save(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_me text := lower(auth.jwt()->>'email');
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_id uuid := nullif(p->>'id','')::uuid;
  v_unit text := p->>'unit';
  v_kind text := p->>'kind';
  v_date date := nullif(p->>'entry_date','')::date;
  v_mid text := trim(coalesce(p->>'member_id',''));
  v_name text := trim(coalesce(p->>'member_name',''));
  v_phone text := public.boha_rd_clean_phone(p->>'phone');
  v_age integer := nullif(p->>'age','')::integer;
  v_re boolean := coalesce((p->>'is_rematricula')::boolean, false);
  v_old text := nullif(trim(coalesce(p->>'old_plan','')),'');
  v_stop text := nullif(trim(coalesce(p->>'stop_reason','')),'');
  v_ex boolean := (p->>'is_ex_aluno')::boolean;
  v_src text := nullif(trim(coalesce(p->>'source','')),'');
  v_ev text := nullif(trim(coalesce(p->>'evaluator_name','')),'');
  v_refs jsonb := coalesce(p->'referrals','[]'::jsonb);
  v_clean jsonb := '[]'::jsonb; r jsonb; o public.boha_rd_entries; v_is_admin boolean := (public.boha_role() = 'admin');
begin
  if not public.boha_rd_ok() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_id is not null then
    select * into o from public.boha_rd_entries where id = v_id;
    if not found then raise exception 'Registro não encontrado.'; end if;
    if o.created_by <> v_me and not v_is_admin then raise exception 'Você só pode alterar o que você mesma registrou.' using errcode='42501'; end if;
    v_unit := o.unit; v_kind := o.kind;
    if v_date is null then v_date := o.entry_date; end if;
  end if;
  if v_unit is null or v_unit not in ('cb','te','ma') or not public.boha_unit_ok(v_unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_kind is null or v_kind not in ('contrato','avaliacao','indicacao') then raise exception 'Tipo de registro inválido.'; end if;
  if v_date is null then v_date := today; end if;
  if not v_is_admin and (v_date > today or v_date < today - 7) then raise exception 'A data precisa ser de hoje ou dos últimos 7 dias.'; end if;
  if char_length(v_mid) < 1 or char_length(v_mid) > 40 then raise exception 'Informe o ID.'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 120 then raise exception 'Informe o nome.'; end if;

  if v_kind = 'contrato' then
    if char_length(v_phone) < 8 then raise exception 'Informe o telefone.'; end if;
    if v_age is null or v_age < 1 or v_age > 120 then raise exception 'Informe a idade.'; end if;
    if v_ex is null then raise exception 'Informe se é ex-aluno.'; end if;
    if v_src is null then raise exception 'Informe por onde conheceu a Boha.'; end if;
    if v_re and (v_old is null or v_stop is null) then raise exception 'Rematrícula: informe o plano antigo e o motivo de ter parado.'; end if;
    if not v_re then v_old := null; v_stop := null; end if;
    v_ev := null; v_clean := '[]'::jsonb;
  elsif v_kind = 'avaliacao' then
    if v_ev is null or not exists (select 1 from public.boha_employees e where e.status = 'active' and e.name = v_ev and (e.unit = v_unit or e.unit = 'rede')) then
      raise exception 'Escolha quem fez a avaliação na lista.'; end if;
    v_phone := null; v_age := null; v_re := false; v_old := null; v_stop := null; v_ex := null; v_src := null; v_clean := '[]'::jsonb;
  else
    if jsonb_typeof(v_refs) <> 'array' or jsonb_array_length(v_refs) < 1 or jsonb_array_length(v_refs) > 10 then raise exception 'Informe de 1 a 10 indicados.'; end if;
    for r in select * from jsonb_array_elements(v_refs) loop
      if char_length(trim(coalesce(r->>'name',''))) < 1 or char_length(trim(r->>'name')) > 120 then raise exception 'Cada indicado precisa de nome.'; end if;
      if char_length(public.boha_rd_clean_phone(r->>'phone')) < 8 then raise exception 'Cada indicado precisa de telefone.'; end if;
      v_clean := v_clean || jsonb_build_array(jsonb_build_object('name', trim(r->>'name'), 'phone', public.boha_rd_clean_phone(r->>'phone')));
    end loop;
    v_phone := null; v_age := null; v_re := false; v_old := null; v_stop := null; v_ex := null; v_src := null; v_ev := null;
  end if;

  if v_id is null then
    if (select count(*) from public.boha_rd_entries x where x.created_by = v_me and x.created_at > now() - interval '1 day') >= 300 then raise exception 'Limite diário de registros atingido.'; end if;
    insert into public.boha_rd_entries(unit, entry_date, kind, member_id, member_name, phone, age, is_rematricula, old_plan, stop_reason, is_ex_aluno, source, evaluator_name, referrals, created_by, created_by_name)
    values (v_unit, v_date, v_kind, v_mid, v_name, v_phone, v_age, v_re, v_old, v_stop, v_ex, v_src, v_ev, v_clean, v_me, public.boha_central_name())
    returning id into v_id;
  else
    update public.boha_rd_entries set entry_date = v_date, member_id = v_mid, member_name = v_name, phone = v_phone, age = v_age, is_rematricula = v_re, old_plan = v_old,
      stop_reason = v_stop, is_ex_aluno = v_ex, source = v_src, evaluator_name = v_ev, referrals = v_clean, updated_at = now() where id = v_id;
  end if;
  return v_id;
end $$;
revoke all on function public.boha_rd_save(jsonb) from public, anon;
grant execute on function public.boha_rd_save(jsonb) to authenticated;

create or replace function public.boha_rd_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.boha_rd_entries;
begin
  if not public.boha_rd_ok() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  select * into o from public.boha_rd_entries where id = p_id;
  if not found then return; end if;
  if not public.boha_unit_ok(o.unit) or (o.created_by <> lower(auth.jwt()->>'email') and public.boha_role() <> 'admin') then raise exception 'Você só pode excluir o que você mesma registrou.' using errcode='42501'; end if;
  delete from public.boha_rd_entries where id = p_id;
end $$;
revoke all on function public.boha_rd_delete(uuid) from public, anon;
grant execute on function public.boha_rd_delete(uuid) to authenticated;

-- ============ agendamentos ============
-- etiqueta personalizada de cada consultora (nome curto + cor)
create table if not exists public.boha_reception_tags (
  email text primary key,
  label text not null check (char_length(label) between 1 and 20),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  updated_at timestamptz not null default now()
);
alter table public.boha_reception_tags enable row level security;
revoke all on public.boha_reception_tags from anon, authenticated;

create table if not exists public.boha_ag_appointments (
  id uuid primary key default gen_random_uuid(),
  unit text not null check (unit in ('cb','te','ma')),
  appt_date date not null check (appt_date between date '2020-01-01' and date '2100-01-01'),
  appt_time time not null,
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 8 and 30),
  consultant_email text not null,
  consultant_name text check (consultant_name is null or char_length(consultant_name) <= 80),
  status text not null default 'agendado' check (status in ('agendado','compareceu','faltou','cancelado')),
  note text not null default '' check (char_length(note) <= 200),
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists boha_ag_day on public.boha_ag_appointments(unit, appt_date, appt_time);
alter table public.boha_ag_appointments enable row level security;
revoke all on public.boha_ag_appointments from anon, authenticated;
grant select on public.boha_ag_appointments to authenticated;
drop policy if exists ag_read on public.boha_ag_appointments;
create policy ag_read on public.boha_ag_appointments for select to authenticated using (public.boha_ag_ok() or public.boha_agc_ok());
drop policy if exists ag_scope on public.boha_ag_appointments;
create policy ag_scope on public.boha_ag_appointments as restrictive for all to authenticated using (public.boha_unit_ok(unit)) with check (public.boha_unit_ok(unit));

-- equipe da unidade (recepção e gerente) com a etiqueta de cada uma
create or replace function public.boha_ag_team(p_unit text) returns table(email text, name text, role text, label text, color text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.boha_rd_ok() or public.boha_rdc_ok() or public.boha_ag_ok() or public.boha_agc_ok()) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if p_unit is null or p_unit not in ('cb','te','ma') or not public.boha_unit_ok(p_unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select a.email, left(coalesce(nullif(trim(a.name),''), initcap(split_part(a.email,'@',1))), 80), a.role, t.label, t.color
    from public.boha_access a left join public.boha_reception_tags t on t.email = a.email
    where a.role in ('recepcao','gerente') and (a.unit = p_unit or p_unit = any(a.extra_units))
    order by a.role desc, 2;
end $$;
revoke all on function public.boha_ag_team(text) from public, anon;
grant execute on function public.boha_ag_team(text) to authenticated;

-- a própria pessoa define a etiqueta (gerente e administrador podem definir a de outra)
create or replace function public.boha_ag_tag_save(p_label text, p_color text, p_email text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me text := lower(auth.jwt()->>'email'); v_target text := lower(coalesce(nullif(trim(p_email),''), v_me)); v_l text := trim(coalesce(p_label,''));
begin
  if not (public.boha_rd_ok() or public.boha_ag_ok() or public.boha_rdc_ok() or public.boha_agc_ok()) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_target <> v_me and public.boha_role() not in ('gerente','admin') then raise exception 'Você só pode mudar a sua etiqueta.' using errcode='42501'; end if;
  if char_length(v_l) < 1 or char_length(v_l) > 20 then raise exception 'A etiqueta precisa ter de 1 a 20 letras.'; end if;
  if p_color is null or p_color !~ '^#[0-9a-fA-F]{6}$' then raise exception 'Cor inválida.'; end if;
  if v_target <> v_me and not exists (select 1 from public.boha_access a where a.email = v_target and (a.unit is null or public.boha_unit_ok(a.unit))) then raise exception 'Pessoa fora da sua unidade.' using errcode='42501'; end if;
  insert into public.boha_reception_tags(email, label, color, updated_at) values (v_target, v_l, p_color, now())
  on conflict (email) do update set label = excluded.label, color = excluded.color, updated_at = now();
end $$;
revoke all on function public.boha_ag_tag_save(text,text,text) from public, anon;
grant execute on function public.boha_ag_tag_save(text,text,text) to authenticated;

create or replace function public.boha_ag_save(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_me text := lower(auth.jwt()->>'email');
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_id uuid := nullif(p->>'id','')::uuid;
  v_unit text := p->>'unit';
  v_date date := nullif(p->>'appt_date','')::date;
  v_time time := nullif(p->>'appt_time','')::time;
  v_name text := trim(coalesce(p->>'name',''));
  v_phone text := public.boha_rd_clean_phone(p->>'phone');
  v_cons text := lower(coalesce(nullif(trim(p->>'consultant_email'),''), v_me));
  v_status text := coalesce(nullif(p->>'status',''), 'agendado');
  v_note text := left(trim(coalesce(p->>'note','')), 200);
  o public.boha_ag_appointments; v_cname text; v_role text := public.boha_role();
begin
  if not public.boha_ag_ok() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_id is not null then
    select * into o from public.boha_ag_appointments where id = v_id;
    if not found then raise exception 'Agendamento não encontrado.'; end if;
    if v_role not in ('gerente','admin') and o.created_by <> v_me and o.consultant_email <> v_me then raise exception 'Você só pode alterar o que você mesma agendou.' using errcode='42501'; end if;
    v_unit := o.unit;
  end if;
  if v_unit is null or v_unit not in ('cb','te','ma') or not public.boha_unit_ok(v_unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_date is null or v_date < today - 30 or v_date > today + 365 then raise exception 'Escolha uma data válida.'; end if;
  if v_time is null then raise exception 'Informe o horário.'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 120 then raise exception 'Informe o nome.'; end if;
  if char_length(v_phone) < 8 then raise exception 'Informe o telefone.'; end if;
  if v_status not in ('agendado','compareceu','faltou','cancelado') then raise exception 'Situação inválida.'; end if;
  select left(coalesce(nullif(trim(a.name),''), initcap(split_part(a.email,'@',1))), 80) into v_cname from public.boha_access a
   where a.email = v_cons and a.role in ('recepcao','gerente') and (a.unit = v_unit or v_unit = any(a.extra_units) or a.unit is null);
  if v_cname is null then raise exception 'Escolha a consultora que agendou.'; end if;
  if v_id is null then
    if (select count(*) from public.boha_ag_appointments x where x.created_by = v_me and x.created_at > now() - interval '1 day') >= 200 then raise exception 'Limite diário atingido.'; end if;
    insert into public.boha_ag_appointments(unit, appt_date, appt_time, name, phone, consultant_email, consultant_name, status, note, created_by)
    values (v_unit, v_date, v_time, v_name, v_phone, v_cons, v_cname, v_status, v_note, v_me) returning id into v_id;
  else
    update public.boha_ag_appointments set appt_date = v_date, appt_time = v_time, name = v_name, phone = v_phone, consultant_email = v_cons, consultant_name = v_cname,
      status = v_status, note = v_note, updated_at = now() where id = v_id;
  end if;
  return v_id;
end $$;
revoke all on function public.boha_ag_save(jsonb) from public, anon;
grant execute on function public.boha_ag_save(jsonb) to authenticated;

create or replace function public.boha_ag_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.boha_ag_appointments; v_me text := lower(auth.jwt()->>'email');
begin
  if not public.boha_ag_ok() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  select * into o from public.boha_ag_appointments where id = p_id;
  if not found then return; end if;
  if not public.boha_unit_ok(o.unit) or (public.boha_role() not in ('gerente','admin') and o.created_by <> v_me and o.consultant_email <> v_me) then raise exception 'Você só pode excluir o que você mesma agendou.' using errcode='42501'; end if;
  delete from public.boha_ag_appointments where id = p_id;
end $$;
revoke all on function public.boha_ag_delete(uuid) from public, anon;
grant execute on function public.boha_ag_delete(uuid) to authenticated;

-- ============ módulos novos na lista de permissões ============
alter table public.boha_role_modules drop constraint if exists boha_role_modules_valid;
alter table public.boha_role_modules add constraint boha_role_modules_valid
  check (modules <@ array['hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes','relatorio','relcentral','agenda','agcentral']::text[]);
create or replace function public.boha_role_modules_save(p_role text, p_modules text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.boha_is_admin() then raise exception 'Só administradores podem editar perfis.' using errcode='42501'; end if;
  if p_role not in ('dono','gerente','marketing','recepcao') then raise exception 'Perfil inválido.'; end if;
  if p_modules is null or exists (select 1 from unnest(p_modules) m where m is null or m not in ('hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes','relatorio','relcentral','agenda','agcentral')) then raise exception 'Módulo inválido.'; end if;
  insert into public.boha_role_modules(role,modules,updated_at)
    values (p_role,(select coalesce(array_agg(distinct m),'{}'::text[]) from unnest(p_modules) m),now())
    on conflict (role) do update set modules=excluded.modules,updated_at=now();
end $$;
revoke all on function public.boha_role_modules_save(text,text[]) from public, anon;
grant execute on function public.boha_role_modules_save(text,text[]) to authenticated;

-- ordem/áreas à vista por perfil: aceita os módulos novos
create or replace function public.boha_role_hidden_save(p_role text, p_hidden text[], p_order text[] default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_valid text[] := array['hierarquia','resultados','qualidade','checklist','compras','marketing','manuais','funcionarios','calendario','nps','clima','mural','instagram','campanhas','escalas','rotina','artes','solicitacoes','acervo','talentos','mapas','central','adm','reunioes','relatorio','relcentral','agenda','agcentral','acessos','ordem'];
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

-- ponto de partida: recepção preenche o relatório e usa a agenda; gerente analisa (centrais) e vê a agenda
update public.boha_role_modules set modules = (select array_agg(distinct m) from unnest(modules || array['relatorio','agenda']) m), updated_at = now() where role = 'recepcao';
update public.boha_role_modules set modules = (select array_agg(distinct m) from unnest(modules || array['relcentral','agcentral','agenda']) m), updated_at = now() where role = 'gerente';

insert into public.boha_notices(title, body, module, audience, created_by)
select 'Novo: Relatório diário e Agendamentos',
  'Recepção: registre no Relatório diário os contratos, as avaliações e as indicações do dia, e use Agendamentos para marcar quem vem à unidade. Gerente: acompanhe tudo nas centrais, com ranking da equipe.',
  'relatorio', array['admin','recepcao','gerente'], 'Sistema BOHA'
where not exists (select 1 from public.boha_notices where title = 'Novo: Relatório diário e Agendamentos');
