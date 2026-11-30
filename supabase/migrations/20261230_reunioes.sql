-- Módulo "Reuniões": calendário do mês com data, horário, pauta e ata de cada reunião.
-- Vê quem tem o módulo liberado (administrador, dono e gerente por padrão). Cria e edita administrador, dono e gerente;
-- o gerente edita só as reuniões que criou. Avisos no sino: reunião marcada, "amanhã" e "hoje".

create table if not exists public.boha_meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 140),
  meeting_date date not null check (meeting_date between date '2020-01-01' and date '2100-01-01'),
  start_time time,
  end_time time,
  place text check (place is null or char_length(place) <= 200),
  link text check (link is null or (char_length(link) <= 600 and link ~* '^https?://[^[:space:]]+$')),
  unit text check (unit is null or unit in ('cb','te','ma')),   -- null = rede toda
  agenda text not null default '' check (char_length(agenda) <= 4000),
  participants text not null default '' check (char_length(participants) <= 500),
  notes text not null default '' check (char_length(notes) <= 6000),
  status text not null default 'agendada' check (status in ('agendada','realizada','cancelada')),
  created_by text not null default '',
  created_by_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time is null or start_time is null or end_time > start_time)
);
create index if not exists boha_meetings_date on public.boha_meetings(meeting_date, start_time);

create table if not exists public.boha_meeting_notified (
  meeting_id uuid not null references public.boha_meetings(id) on delete cascade,
  email text not null,
  kind text not null check (kind in ('amanha','hoje')),
  primary key (meeting_id, email, kind)
);

alter table public.boha_meetings enable row level security;
alter table public.boha_meeting_notified enable row level security;
revoke all on public.boha_meetings, public.boha_meeting_notified from anon, authenticated;
grant select, insert, update, delete on public.boha_meetings to authenticated;

create or replace function public.boha_meeting_can_write(p_created_by text, p_unit text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.boha_can('reunioes') and public.boha_role() in ('admin','dono','gerente')
    and (p_unit is null or public.boha_unit_ok(p_unit))
    and (public.boha_role() in ('admin','dono') or p_created_by = lower(auth.jwt()->>'email'))
$$;
revoke all on function public.boha_meeting_can_write(text,text) from public, anon;
grant execute on function public.boha_meeting_can_write(text,text) to authenticated;

drop policy if exists meet_read on public.boha_meetings;
create policy meet_read on public.boha_meetings for select to authenticated
  using (public.boha_can('reunioes') and (unit is null or public.boha_unit_ok(unit)));
drop policy if exists meet_insert on public.boha_meetings;
create policy meet_insert on public.boha_meetings for insert to authenticated
  with check (public.boha_can('reunioes') and public.boha_role() in ('admin','dono','gerente') and (unit is null or public.boha_unit_ok(unit)));
drop policy if exists meet_update on public.boha_meetings;
create policy meet_update on public.boha_meetings for update to authenticated
  using (public.boha_meeting_can_write(created_by, unit)) with check (public.boha_meeting_can_write(created_by, unit));
drop policy if exists meet_delete on public.boha_meetings;
create policy meet_delete on public.boha_meetings for delete to authenticated using (public.boha_meeting_can_write(created_by, unit));

-- Quem criou e quando vêm do servidor; mudar data/horário zera os lembretes já enviados.
create or replace function public.boha_meeting_before() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(auth.jwt()->>'email');
begin
  if tg_op = 'INSERT' then
    new.created_by := v_email;
    new.created_by_name := coalesce((select coalesce(nullif(trim(a.name),''), initcap(split_part(a.email,'@',1))) from public.boha_access a where a.email = v_email), '');
    new.created_at := now(); new.updated_at := now();
  else
    new.created_by := old.created_by; new.created_by_name := old.created_by_name; new.created_at := old.created_at; new.updated_at := now();
    if new.meeting_date is distinct from old.meeting_date or new.start_time is distinct from old.start_time or new.status is distinct from old.status then
      delete from public.boha_meeting_notified where meeting_id = old.id;
    end if;
  end if;
  new.title := trim(new.title);
  return new;
end $$;
drop trigger if exists boha_meeting_before on public.boha_meetings;
create trigger boha_meeting_before before insert or update on public.boha_meetings for each row execute function public.boha_meeting_before();

-- Aviso de reunião marcada (administradores, donos e gerentes)
create or replace function public.boha_meeting_after_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.boha_notices(title, body, module, audience, created_by)
  values ('Reunião marcada: ' || left(new.title, 80),
    to_char(new.meeting_date, 'DD/MM/YYYY') || coalesce(' às ' || to_char(new.start_time, 'HH24:MI'), '') || coalesce(' · ' || nullif(new.place,''), '') || ' · marcada por ' || coalesce(nullif(new.created_by_name,''),'alguém'),
    'reunioes', array['admin','dono','gerente'], 'Sistema BOHA');
  return new;
end $$;
drop trigger if exists boha_meeting_after_insert on public.boha_meetings;
create trigger boha_meeting_after_insert after insert on public.boha_meetings for each row execute function public.boha_meeting_after_insert();

-- Lembretes: "hoje" e "amanhã". Roda quando a pessoa abre o sistema e só avisa uma vez por reunião.
create or replace function public.boha_meeting_remind() returns integer
language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(auth.jwt()->>'email'); today date := (now() at time zone 'America/Sao_Paulo')::date; m record; k text; v_n integer := 0; ins integer;
begin
  if v_email is null or not public.boha_can('reunioes') then return 0; end if;
  for m in select * from public.boha_meetings
    where status = 'agendada' and meeting_date between today and today + 1 and (unit is null or public.boha_unit_ok(unit)) loop
    k := case when m.meeting_date = today then 'hoje' else 'amanha' end;
    insert into public.boha_meeting_notified(meeting_id, email, kind) values (m.id, v_email, k) on conflict do nothing;
    get diagnostics ins = row_count;
    if ins > 0 then
      insert into public.boha_notices(title, body, module, audience, created_by, to_email)
      values (case k when 'hoje' then 'Reunião hoje' else 'Reunião amanhã' end || ': ' || left(m.title, 80),
        coalesce(to_char(m.start_time, 'HH24:MI') || ' · ', '') || coalesce(nullif(m.place,'') || ' · ', '') || left(regexp_replace(m.agenda, E'\\s+', ' ', 'g'), 140),
        'reunioes', null, 'Sistema BOHA', v_email);
      v_n := v_n + 1;
    end if;
  end loop;
  return v_n;
end $$;
revoke all on function public.boha_meeting_remind() from public, anon;
grant execute on function public.boha_meeting_remind() to authenticated;

-- Libera o módulo: gerente e dono (administrador já vê tudo)
update public.boha_role_modules set modules = array_append(modules,'reunioes'), updated_at = now()
 where role in ('gerente','dono') and not ('reunioes' = any(modules));

insert into public.boha_notices(title,body,module,audience,created_by)
select 'Novo: Reuniões',
  'Veja o calendário de reuniões do mês, com dia, horário, local e pauta. O sino avisa quando a reunião está chegando.',
  'reunioes',array['admin','dono','gerente'],'Sistema BOHA'
where not exists (select 1 from public.boha_notices where title='Novo: Reuniões');
