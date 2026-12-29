-- Pedidos fictícios para validar visualmente o Kanban.
-- Não é uma migration (não faz parte do schema), é só pra teste manual.
-- Rode quantas vezes quiser; cada execução cria pedidos novos.

with pizzaria as (
  select id from establishments where slug = 'pizzaria-teste'
),
pedido_1 as (
  insert into orders (
    establishment_id, customer_name, customer_phone, fulfillment_type,
    address_street, address_number, address_neighborhood, address_reference,
    payment_method, status, delivery_fee, total_amount
  )
  select id, 'Maria Silva', '11999990001', 'delivery',
         'Rua das Flores', '123', 'Centro', 'Portão azul',
         'pix', 'received', 5.00, 59.90
  from pizzaria
  returning id
),
pedido_2 as (
  insert into orders (
    establishment_id, customer_name, customer_phone, fulfillment_type,
    payment_method, status, delivery_fee, total_amount
  )
  select id, 'João Pereira', '11999990002', 'pickup',
         'cash', 'preparing', 0, 44.90
  from pizzaria
  returning id
),
pedido_3 as (
  insert into orders (
    establishment_id, customer_name, customer_phone, fulfillment_type,
    address_street, address_number, address_neighborhood,
    payment_method, status, delivery_fee, total_amount
  )
  select id, 'Ana Costa', '11999990003', 'delivery',
         'Av. Brasil', '500', 'Jardim América',
         'card_on_delivery', 'out_for_delivery', 7.00, 72.80
  from pizzaria
  returning id
)
insert into order_items (order_id, product_name, variant_name, unit_price, quantity, subtotal)
select id, 'Pizza Calabresa', 'Grande', 54.90, 1, 54.90 from pedido_1
union all
select id, 'Pizza Marguerita', 'Média', 44.90, 1, 44.90 from pedido_2
union all
select id, 'Pizza Frango com Catupiry', 'Grande', 59.90, 1, 59.90 from pedido_3
union all
select id, 'Refrigerante 2L', null, 12.90, 1, 12.90 from pedido_3;
