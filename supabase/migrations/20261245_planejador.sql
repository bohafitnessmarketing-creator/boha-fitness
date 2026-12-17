-- A Fazer Planejador: linha do tempo compartilhada do marketing.
-- Acesso SOMENTE para os dois e-mails abaixo (bohafitnessmarketing@gmail.com e
-- matheuss0075535@gmail.com), tanto na tela (equipe.html) quanto aqui no banco
-- (RLS). Nenhum outro perfil lê ou altera estes itens.
-- O módulo "A fazer" atual (boha_tasks) não muda para o restante da equipe.

create table if not exists public.boha_planner_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  details text not null default '',
  unit text not null default 'rede'
    check (unit in ('rede', 'casa-branca', 'santa-tereza', 'macedonia')),
  plan_date date not null,
  plan_time time,
  done_at timestamptz,
  created_by text default lower(auth.jwt()->>'email'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists boha_planner_items_when
  on public.boha_planner_items (plan_date, plan_time);

alter table public.boha_planner_items enable row level security;
revoke all on public.boha_planner_items from anon, authenticated;
grant select, insert, update, delete on public.boha_planner_items to authenticated;

-- Só os dois e-mails do planejador, em qualquer operação.
drop policy if exists planner_items_all on public.boha_planner_items;
create policy planner_items_all on public.boha_planner_items
  for all to authenticated
  using (lower(auth.jwt()->>'email') in ('bohafitnessmarketing@gmail.com', 'matheuss0075535@gmail.com'))
  with check (lower(auth.jwt()->>'email') in ('bohafitnessmarketing@gmail.com', 'matheuss0075535@gmail.com'));

-- updated_at sempre atual, sem depender da tela.
create or replace function public.boha_planner_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists boha_planner_items_touch on public.boha_planner_items;
create trigger boha_planner_items_touch
  before update on public.boha_planner_items
  for each row execute function public.boha_planner_touch();

-- Seed do plano de 17 a 20/12/2026 (horários de America/Sao_Paulo).
-- Ids fixos + on conflict do nothing: rodar de novo não duplica nem desfaz
-- o que já foi marcado como feito/editado.
insert into public.boha_planner_items (id, title, details, unit, plan_date, plan_time) values
  ('20261245-0000-4000-8000-000000000001',
   'Gravar vídeo de Natal nas 3 unidades',
   'Passar nas três unidades e gravar um vídeo de cada uma com as decorações de Natal. Pauta: Papai Noel com IA falando "comece em dezembro, sem esperar janeiro". Macedônia não tem aulas coletivas: lá o vídeo é musculação e estrutura.',
   'rede', '2026-12-17', '15:30'),
  ('20261245-0000-4000-8000-000000000002',
   'Gravar aula de GAP',
   'Última aparição no feed em 06/08/2026. Santa Tereza não tem aula de Fit Dance.',
   'santa-tereza', '2026-12-17', '18:00'),
  ('20261245-0000-4000-8000-000000000003',
   'Takes no comecinho do Sertanejo',
   'Ficar no início da aula com Guilherme e Elisangela (@guieelidance), conversar com a turma e fazer takes. Sair antes das 20h (compromisso).',
   'santa-tereza', '2026-12-17', '19:15'),
  ('20261245-0000-4000-8000-000000000004',
   'Gravar Cross — estreia no feed',
   'Modalidade que nunca apareceu no feed da Santa Tereza. Casa Branca não tem aula de Cross.',
   'santa-tereza', '2026-12-18', '18:00'),
  ('20261245-0000-4000-8000-000000000005',
   'Takes no comecinho do Ritmos — estreia no feed',
   'Mesmo esquema do Sertanejo: ficar no início, conversar com a turma e fazer takes.',
   'santa-tereza', '2026-12-18', '19:15'),
  ('20261245-0000-4000-8000-000000000006',
   'Postar comunicado da pausa das aulas coletivas',
   'Casa Branca e Santa Tereza; retorno em 11/01/2027. Arte pronta. Não postar na Macedônia, que não tem aulas coletivas.',
   'rede', '2026-12-18', null),
  ('20261245-0000-4000-8000-000000000007',
   'Takes do Ritmos',
   'Participar do comecinho da aula só para os takes.',
   'casa-branca', '2026-12-18', '20:00'),
  ('20261245-0000-4000-8000-000000000008',
   'Takes do Jiu-Jitsu',
   'Participar do comecinho da aula só para os takes.',
   'casa-branca', '2026-12-18', '21:00'),
  ('20261245-0000-4000-8000-000000000009',
   'Unidade fechada — grande mudança',
   'Comunicado já publicado no @bohafitness. Stories de bastidor se passar lá.',
   'casa-branca', '2026-12-19', null),
  ('20261245-0000-4000-8000-000000000010',
   'Unidade fechada — grande mudança',
   'Pensar a reabertura de 21/12.',
   'casa-branca', '2026-12-20', null)
on conflict (id) do nothing;
