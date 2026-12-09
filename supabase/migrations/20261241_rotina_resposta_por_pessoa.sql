-- Rotina: a resposta Sim/Não é de CADA pessoa (o checklist é individual: uma por tarefa, dia e pessoa).
-- Antes, a procura pela resposta do dia ignorava quem respondeu e travava a tarefa para todas as outras com a mensagem
-- "Esta tarefa já foi respondida por outra pessoa hoje".
CREATE OR REPLACE FUNCTION public.boha_routine_answer(p_routine uuid, p_unit text, p_answer text, p_student text DEFAULT NULL::text, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_me text := lower(auth.jwt()->>'email'); v_role text := public.boha_role();
        v_today date := (now() at time zone 'America/Sao_Paulo')::date;
        r record; c record; v_id uuid; v_name text; v_unitname text;
        v_stu text := trim(coalesce(p_student,'')); v_note text := trim(coalesce(p_note,''));
begin
  if not (public.boha_can('rotina') and v_role in ('recepcao','gerente','marketing','admin')) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if p_unit is null or p_unit not in ('cb','te','ma') or not public.boha_unit_ok(p_unit) then raise exception 'Acesso negado.' using errcode='42501'; end if;
  if p_answer not in ('sim','nao') then raise exception 'Responda Sim ou Não.'; end if;
  select * into r from public.boha_routines x where x.id = p_routine and x.active and x.ask is not null and (x.unit is null or x.unit = p_unit);
  if not found then raise exception 'Tarefa não encontrada.'; end if;
  select coalesce(nullif(trim(a.name),''), initcap(split_part(v_me,'@',1))) into v_name from public.boha_access a where a.email = v_me;
  select * into c from public.boha_routine_checks k where k.routine_id = p_routine and k.unit = p_unit and k.check_date = v_today and k.done_by = v_me;
  if p_answer = 'nao' then
    if found then
      if exists (select 1 from public.boha_routine_records z where z.check_id = c.id) then raise exception 'Já existem registros de Sim. Apague-os antes de responder Não.'; end if;
      update public.boha_routine_checks set answer = 'nao' where id = c.id;
      return c.id;
    end if;
    insert into public.boha_routine_checks(routine_id, unit, check_date, done_by, done_by_name, answer)
      values (p_routine, p_unit, v_today, v_me, left(v_name,80), 'nao') returning id into v_id;
    return v_id;
  end if;
  if char_length(v_stu) < 1 or char_length(v_stu) > 40 then raise exception 'Informe o ID do aluno.'; end if;
  if char_length(v_note) < 1 or char_length(v_note) > 1000 then raise exception 'Escreva a anotação (até 1000 caracteres).'; end if;
  if (select count(*) from public.boha_routine_records z where z.routine_id = p_routine and z.unit = p_unit and z.check_date = v_today) >= 30 then
    raise exception 'Limite de registros do dia atingido.'; end if;
  if found then
    v_id := c.id; update public.boha_routine_checks set answer = 'sim' where id = c.id;
  else
    insert into public.boha_routine_checks(routine_id, unit, check_date, done_by, done_by_name, answer)
      values (p_routine, p_unit, v_today, v_me, left(v_name,80), 'sim') returning id into v_id;
  end if;
  insert into public.boha_routine_records(check_id, routine_id, unit, check_date, student_id, note, done_by, done_by_name)
    values (v_id, p_routine, p_unit, v_today, v_stu, v_note, v_me, left(v_name,80));
  perform public.boha_notify_unit_managers(p_unit,
    left('Registro na Rotina · ' || public.boha_unit_name(p_unit), 120),
    left(coalesce(v_name,'A recepção') || ' registrou em "' || r.title || '" · aluno ID ' || v_stu || ': ' || v_note, 560), 'rotina');
  return v_id;
end $function$
;
