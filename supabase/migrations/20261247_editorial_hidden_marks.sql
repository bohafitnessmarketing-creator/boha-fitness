-- Calendário editorial: datas comemorativas que a equipe tirou do calendário.
-- A lista de datas (feriados, datas fitness) é fixa no código; esta tabela guarda
-- as que foram removidas manualmente, valendo para todo mundo com acesso ao
-- Calendário editorial. Restaurar = apagar as linhas.
create table if not exists public.boha_editorial_hidden_marks (
  mark_date date not null,
  title text not null check (char_length(title) between 1 and 160),
  created_by text,
  created_at timestamptz not null default now(),
  primary key (mark_date, title)
);
alter table public.boha_editorial_hidden_marks enable row level security;
revoke all on public.boha_editorial_hidden_marks from anon;
grant select, insert, delete on public.boha_editorial_hidden_marks to authenticated;
drop policy if exists editorial_hidden_marks_access on public.boha_editorial_hidden_marks;
create policy editorial_hidden_marks_access on public.boha_editorial_hidden_marks for all to authenticated
  using (public.boha_can('calendario')) with check (public.boha_can('calendario'));
create or replace function public.boha_editorial_hidden_marks_stamp() returns trigger language plpgsql as $$
begin
  new.created_by := coalesce(lower(auth.jwt()->>'email'), new.created_by);
  return new;
end $$;
drop trigger if exists boha_editorial_hidden_marks_stamp on public.boha_editorial_hidden_marks;
create trigger boha_editorial_hidden_marks_stamp before insert on public.boha_editorial_hidden_marks
  for each row execute function public.boha_editorial_hidden_marks_stamp();

insert into public.boha_notices(title,body,module,audience,created_by)
select 'Calendário editorial sincronizado e datas removíveis',
  'O calendário agora atualiza sozinho para todo mundo que tem acesso, sem recarregar a página. Para tirar uma data comemorativa do calendário (ex.: Corrida de São Silvestre), toque no × ao lado dela; some para todo mundo. Para voltar, use "Datas tiradas" na barra de datas.',
  'calendario',array['admin','marketing'],'Sistema BOHA'
where not exists (select 1 from public.boha_notices where title='Calendário editorial sincronizado e datas removíveis');
