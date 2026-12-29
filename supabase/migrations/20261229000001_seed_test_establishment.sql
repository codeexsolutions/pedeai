-- Seed manual: estabelecimento de teste + vínculo do primeiro usuário autenticado.
-- Rodar após criar o usuário em Authentication > Users no Supabase Dashboard,
-- substituindo o UID abaixo pelo UID do usuário criado.
-- Script idempotente: pode rodar mais de uma vez sem duplicar nem falhar.

insert into establishments (name, slug, phone, delivery_fee, min_order_amount)
values ('Pizzaria Teste', 'pizzaria-teste', '5500000000000', 5.00, 20.00)
on conflict (slug) do nothing;

insert into profiles (id, establishment_id, full_name, role)
values (
  'bdbb7dc4-589a-4d47-afd5-cf77f641ce09',
  (select id from establishments where slug = 'pizzaria-teste'),
  'Operador Teste',
  'owner'
)
on conflict (id) do update set establishment_id = excluded.establishment_id;
