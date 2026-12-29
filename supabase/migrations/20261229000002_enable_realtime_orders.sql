-- Habilita Realtime (postgres_changes) na tabela orders para o kanban atualizar ao vivo.
alter publication supabase_realtime add table orders;
