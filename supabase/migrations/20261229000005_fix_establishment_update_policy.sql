-- Corrige bug: faltava policy de UPDATE para a pizzaria editar os próprios
-- dados em /configuracoes. A policy "staff sees own establishment" era só SELECT.
create policy "staff updates own establishment" on establishments
  for update using (id = auth_establishment_id())
  with check (id = auth_establishment_id());
