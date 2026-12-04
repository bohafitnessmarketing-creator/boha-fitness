-- Aviso no sino: toda vez que alguém registra no Relatório diário ou cria um agendamento,
-- os OUTROS (recepcionistas e gerentes da mesma unidade que têm o módulo) recebem a notificação. Quem registrou não recebe.

create or replace function public.boha_unit_label(u text) returns text language sql immutable set search_path = '' as $$
  select case u when 'cb' then 'Casa Branca' when 'te' then 'Santa Tereza' when 'ma' then 'Macedônia' else u end $$;

create or replace function public.boha_rd_notify() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record; v_who text; v_what text; v_body text;
begin
  v_who := coalesce(nullif(split_part(trim(coalesce(new.created_by_name,'')), ' ', 1), ''), 'Alguém');
  v_what := case new.kind when 'contrato' then 'um contrato' when 'avaliacao' then 'uma avaliação' else 'uma indicação' end;
  v_body := new.member_name || ' (ID ' || new.member_id || ')'
    || case new.kind
         when 'avaliacao' then ' · avaliação com ' || coalesce(new.evaluator_name, '—')
         when 'indicacao' then ' · ' || jsonb_array_length(new.referrals) || ' indicado' || case when jsonb_array_length(new.referrals) = 1 then '' else 's' end
         else case when new.is_rematricula then ' · rematrícula' else '' end end
    || ' · ' || public.boha_unit_label(new.unit);
  for r in select a.email, a.role from public.boha_access a
    where a.role in ('recepcao','gerente') and (a.unit = new.unit or new.unit = any(a.extra_units)) and a.email <> new.created_by
      and exists (select 1 from public.boha_role_modules m where m.role = a.role and m.modules && array['relatorio','relcentral'])
  loop
    insert into public.boha_notices(title, body, module, audience, created_by, to_email)
    values (left(v_who || ' registrou ' || v_what, 120), left(v_body, 600), case r.role when 'gerente' then 'relcentral' else 'relatorio' end, null, 'Sistema BOHA', r.email);
  end loop;
  return new;
end $$;
drop trigger if exists boha_rd_notify on public.boha_rd_entries;
create trigger boha_rd_notify after insert on public.boha_rd_entries for each row execute function public.boha_rd_notify();

create or replace function public.boha_ag_notify() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record; v_who text; v_body text;
begin
  v_who := coalesce(nullif(split_part(trim(coalesce(new.consultant_name,'')), ' ', 1), ''), 'Alguém');
  v_body := to_char(new.appt_date, 'DD/MM') || ' às ' || to_char(new.appt_time, 'HH24:MI') || ' · ' || public.boha_unit_label(new.unit) || ' · ' || new.phone;
  for r in select a.email, a.role from public.boha_access a
    where a.role in ('recepcao','gerente') and (a.unit = new.unit or new.unit = any(a.extra_units)) and a.email <> new.created_by
      and exists (select 1 from public.boha_role_modules m where m.role = a.role and m.modules && array['agenda','agcentral'])
  loop
    insert into public.boha_notices(title, body, module, audience, created_by, to_email)
    values (left(v_who || ' agendou: ' || new.name, 120), left(v_body, 600), case r.role when 'gerente' then 'agcentral' else 'agenda' end, null, 'Sistema BOHA', r.email);
  end loop;
  return new;
end $$;
drop trigger if exists boha_ag_notify on public.boha_ag_appointments;
create trigger boha_ag_notify after insert on public.boha_ag_appointments for each row execute function public.boha_ag_notify();
