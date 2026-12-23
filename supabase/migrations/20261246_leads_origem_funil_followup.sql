-- Leads no agendamento: origem/canal, funil comercial, follow-up estruturado e lembrete.
-- Fase 1 (plano aprovado pelo Boha em 23/12/2026): sem tabela de leads separada;
-- o agendamento é o lead. Lembrete por e-mail é rotina do Muse via Gmail (fora do banco);
-- dentro do sistema, o painel "Follow-ups de hoje / vencidos" usa next_followup_at.
-- Rodar no SQL Editor do Supabase ANTES do merge/deploy das telas.

-- ============ colunas novas no agendamento ============
alter table public.boha_ag_appointments
  add column if not exists origin text
    check (origin is null or origin in
      ('whatsapp','instagram','facebook','google','site','indicacao','passando_na_frente','wellhub_totalpass','outro')),
  add column if not exists origin_detail text
    check (origin_detail is null or char_length(origin_detail) <= 80),
  add column if not exists funnel_status text not null default 'novo'
    check (funnel_status in
      ('novo','em_contato','agendado','compareceu','proposta','matriculado','perdido')),
  add column if not exists lost_reason text
    check (lost_reason is null or lost_reason in
      ('preco','distancia','horario','foi_para_concorrente','sem_resposta','outro')),
  add column if not exists next_followup_at timestamptz,
  add column if not exists last_contact_at timestamptz;

-- backfill do funil a partir do comparecimento atual; origem dos antigos fica nula
-- ("não informado" no relatório, sem inventar dado).
update public.boha_ag_appointments set funnel_status = case status
  when 'agendado' then 'agendado'
  when 'compareceu' then 'compareceu'
  else 'em_contato' end
where funnel_status = 'novo';

create index if not exists boha_ag_followup_due
  on public.boha_ag_appointments(unit, next_followup_at)
  where funnel_status not in ('matriculado','perdido');

-- ============ histórico de follow-ups ============
create table if not exists public.boha_lead_followups (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.boha_ag_appointments(id) on delete cascade,
  unit text not null check (unit in ('cb','te','ma')),
  channel text not null check (channel in ('whatsapp','ligacao','presencial','instagram','email','outro')),
  outcome text not null check (outcome in
    ('respondeu','sem_resposta','pediu_retorno','agendou','compareceu','proposta_enviada','matriculou','perdeu_interesse')),
  note text not null default '' check (char_length(note) <= 300),
  next_followup_at timestamptz,
  created_by text not null,
  created_at timestamptz not null default now()
);
create index if not exists boha_lead_followups_appt
  on public.boha_lead_followups(appointment_id, created_at desc);

alter table public.boha_lead_followups enable row level security;
revoke all on public.boha_lead_followups from anon, authenticated;
grant select on public.boha_lead_followups to authenticated;
drop policy if exists fu_read on public.boha_lead_followups;
create policy fu_read on public.boha_lead_followups for select to authenticated
  using (public.boha_ag_ok() or public.boha_agc_ok());
drop policy if exists fu_scope on public.boha_lead_followups;
create policy fu_scope on public.boha_lead_followups as restrictive for all to authenticated
  using (public.boha_unit_ok(unit)) with check (public.boha_unit_ok(unit));

-- ============ salvar agendamento (estendida: origem, funil, follow-up) ============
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
  v_origin text := nullif(p->>'origin','');
  v_detail text := nullif(left(trim(coalesce(p->>'origin_detail','')), 80),'');
  v_funnel text := nullif(p->>'funnel_status','');
  v_lost text := nullif(p->>'lost_reason','');
  v_next timestamptz := nullif(p->>'next_followup_at','')::timestamptz;
  o public.boha_ag_appointments; v_cname text; v_role text := public.boha_role();
begin
  if not public.boha_ag_ok() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_id is not null then
    select * into o from public.boha_ag_appointments where id = v_id;
    if not found then raise exception 'Agendamento não encontrado.'; end if;
    if v_role not in ('gerente','admin') and o.created_by <> v_me and o.consultant_email <> v_me then raise exception 'Você só pode alterar o que você mesma agendou.' using errcode='42501'; end if;
    v_unit := o.unit;
    -- campos não enviados preservam o que já estava salvo
    if not (p ? 'origin') then v_origin := o.origin; end if;
    if not (p ? 'origin_detail') then v_detail := o.origin_detail; end if;
    if not (p ? 'funnel_status') then v_funnel := o.funnel_status; end if;
    if not (p ? 'lost_reason') then v_lost := o.lost_reason; end if;
    if not (p ? 'next_followup_at') then v_next := o.next_followup_at; end if;
  end if;
  if v_unit is null or v_unit not in ('cb','te','ma') or not public.boha_unit_ok(v_unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if v_date is null or v_date < today - 30 or v_date > today + 365 then raise exception 'Escolha uma data válida.'; end if;
  if v_time is null then raise exception 'Informe o horário.'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 120 then raise exception 'Informe o nome.'; end if;
  if char_length(v_phone) < 8 then raise exception 'Informe o telefone.'; end if;
  if v_status not in ('agendado','compareceu','faltou','cancelado') then raise exception 'Situação inválida.'; end if;
  if v_origin is not null and v_origin not in ('whatsapp','instagram','facebook','google','site','indicacao','passando_na_frente','wellhub_totalpass','outro') then raise exception 'Origem inválida.'; end if;
  if v_id is null and v_origin is null then raise exception 'Informe a origem/canal do lead.'; end if;
  if v_funnel is null then
    v_funnel := case v_status when 'compareceu' then 'compareceu' when 'agendado' then 'agendado' else 'em_contato' end;
  end if;
  if v_funnel not in ('novo','em_contato','agendado','compareceu','proposta','matriculado','perdido') then raise exception 'Etapa do funil inválida.'; end if;
  if v_funnel = 'perdido' then
    if v_lost is null or v_lost not in ('preco','distancia','horario','foi_para_concorrente','sem_resposta','outro') then raise exception 'Informe o motivo da perda.'; end if;
  else
    v_lost := null;
  end if;
  if v_funnel in ('matriculado','perdido') then v_next := null; end if;
  select left(coalesce(nullif(trim(a.name),''), initcap(split_part(a.email,'@',1))), 80) into v_cname from public.boha_access a
   where a.email = v_cons and a.role in ('recepcao','gerente') and (a.unit = v_unit or v_unit = any(a.extra_units) or a.unit is null);
  if v_cname is null then raise exception 'Escolha a consultora que agendou.'; end if;
  if v_id is null then
    if (select count(*) from public.boha_ag_appointments x where x.created_by = v_me and x.created_at > now() - interval '1 day') >= 200 then raise exception 'Limite diário atingido.'; end if;
    insert into public.boha_ag_appointments(unit, appt_date, appt_time, name, phone, consultant_email, consultant_name, status, note, created_by, origin, origin_detail, funnel_status, lost_reason, next_followup_at)
    values (v_unit, v_date, v_time, v_name, v_phone, v_cons, v_cname, v_status, v_note, v_me, v_origin, v_detail, v_funnel, v_lost, v_next) returning id into v_id;
  else
    update public.boha_ag_appointments set appt_date = v_date, appt_time = v_time, name = v_name, phone = v_phone, consultant_email = v_cons, consultant_name = v_cname,
      status = v_status, note = v_note, origin = v_origin, origin_detail = v_detail, funnel_status = v_funnel, lost_reason = v_lost,
      next_followup_at = v_next, updated_at = now() where id = v_id;
  end if;
  return v_id;
end $$;
revoke all on function public.boha_ag_save(jsonb) from public, anon;
grant execute on function public.boha_ag_save(jsonb) to authenticated;

-- ============ registrar contato (follow-up) ============
create or replace function public.boha_lead_followup_save(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_me text := lower(auth.jwt()->>'email');
  v_appt uuid := nullif(p->>'appointment_id','')::uuid;
  v_channel text := p->>'channel';
  v_outcome text := p->>'outcome';
  v_note text := left(trim(coalesce(p->>'note','')), 300);
  v_next timestamptz := nullif(p->>'next_followup_at','')::timestamptz;
  v_lost text := nullif(p->>'lost_reason','');
  o public.boha_ag_appointments; v_id uuid; v_funnel text;
begin
  if not public.boha_ag_ok() then raise exception 'Acesso negado.' using errcode='42501'; end if;
  select * into o from public.boha_ag_appointments where id = v_appt;
  if not found then raise exception 'Lead não encontrado.'; end if;
  if not public.boha_unit_ok(o.unit) or (public.boha_role() not in ('gerente','admin') and o.created_by <> v_me and o.consultant_email <> v_me) then
    raise exception 'Você só pode registrar contato nos seus leads.' using errcode='42501'; end if;
  if v_channel is null or v_channel not in ('whatsapp','ligacao','presencial','instagram','email','outro') then raise exception 'Canal do contato inválido.'; end if;
  if v_outcome is null or v_outcome not in ('respondeu','sem_resposta','pediu_retorno','agendou','compareceu','proposta_enviada','matriculou','perdeu_interesse') then raise exception 'Resultado do contato inválido.'; end if;
  v_funnel := case v_outcome
    when 'matriculou' then 'matriculado'
    when 'perdeu_interesse' then 'perdido'
    when 'proposta_enviada' then 'proposta'
    when 'compareceu' then 'compareceu'
    when 'agendou' then 'agendado'
    else case when o.funnel_status in ('novo','perdido') then 'em_contato' else o.funnel_status end end;
  if v_funnel = 'perdido' and (v_lost is null or v_lost not in ('preco','distancia','horario','foi_para_concorrente','sem_resposta','outro')) then
    raise exception 'Informe o motivo da perda.'; end if;
  if v_funnel in ('matriculado','perdido') then v_next := null; v_lost := case when v_funnel = 'perdido' then v_lost else null end;
  else v_lost := null; end if;
  -- sem resposta e sem data escolhida: retorno padrão no próximo dia útil (09:00 SP)
  if v_outcome = 'sem_resposta' and v_next is null then
    v_next := ((now() at time zone 'America/Sao_Paulo')::date
      + case extract(dow from (now() at time zone 'America/Sao_Paulo')) when 5 then 3 when 6 then 2 else 1 end
      + time '09:00') at time zone 'America/Sao_Paulo';
  end if;
  insert into public.boha_lead_followups(appointment_id, unit, channel, outcome, note, next_followup_at, created_by)
  values (o.id, o.unit, v_channel, v_outcome, v_note, v_next, v_me) returning id into v_id;
  update public.boha_ag_appointments set funnel_status = v_funnel, lost_reason = v_lost,
    next_followup_at = v_next, last_contact_at = now(), updated_at = now() where id = o.id;
  return v_id;
end $$;
revoke all on function public.boha_lead_followup_save(jsonb) from public, anon;
grant execute on function public.boha_lead_followup_save(jsonb) to authenticated;

create or replace function public.boha_lead_followups_list(p_appointment uuid)
returns table(id uuid, channel text, outcome text, note text, next_followup_at timestamptz, created_by text, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare o public.boha_ag_appointments;
begin
  if not (public.boha_ag_ok() or public.boha_agc_ok()) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  select * into o from public.boha_ag_appointments where id = p_appointment;
  if not found or not public.boha_unit_ok(o.unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  return query select f.id, f.channel, f.outcome, f.note, f.next_followup_at, f.created_by, f.created_at
    from public.boha_lead_followups f where f.appointment_id = p_appointment order by f.created_at desc limit 100;
end $$;
revoke all on function public.boha_lead_followups_list(uuid) from public, anon;
grant execute on function public.boha_lead_followups_list(uuid) to authenticated;

insert into public.boha_notices(title, body, module, audience, created_by)
select 'Novo: origem, funil e follow-up nos agendamentos',
  'Ao agendar, informe a origem/canal do lead. No card, use "Registrar contato" para anotar cada follow-up e o próximo retorno; o painel de follow-ups de hoje/vencidos fica ao lado do calendário. Gerente: a Central mostra o funil e a conversão por origem.',
  'agenda', array['admin','recepcao','gerente'], 'Sistema BOHA'
where not exists (select 1 from public.boha_notices where title = 'Novo: origem, funil e follow-up nos agendamentos');
