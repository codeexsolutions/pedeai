-- Administração da plataforma: usuários que podem ver/gerenciar todos os
-- estabelecimentos cadastrados, sem pertencer a nenhum deles (diferente de
-- profiles, que sempre exige um establishment_id).
create table platform_admins (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table platform_admins enable row level security;

create policy "admin sees own row" on platform_admins
  for select using (id = auth.uid());
