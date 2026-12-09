-- Termômetro das gravações: a coluna que guarda legenda e texto do vídeo de cada postagem nunca tinha sido criada
-- no banco em uso (a migração 20261113 não foi aplicada). Sem ela, registrar uma nova postagem com legenda dava erro.
-- Aqui entra só a coluna; os dados antigos daquela migração NÃO são importados.
alter table public.boha_class_postings
  add column if not exists post_details jsonb not null default '[]'::jsonb;
