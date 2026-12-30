-- Dados de Pix do estabelecimento, usados para gerar o QR code/copia-e-cola
-- estático (BR Code) na tela de confirmação do pedido, sem depender de
-- nenhum gateway de pagamento externo.
alter table establishments add column pix_key text;
alter table establishments add column pix_merchant_name text;
alter table establishments add column pix_city text;

-- Inclui payment_method no retorno, para a tela de confirmação saber se
-- deve mostrar o QR code do Pix.
create or replace function get_order_by_tracking_token(token uuid)
returns table (
  id uuid,
  customer_name text,
  fulfillment_type order_fulfillment_type,
  status order_status,
  payment_method payment_method,
  total_amount numeric,
  created_at timestamptz
) as $$
  select id, customer_name, fulfillment_type, status, payment_method, total_amount, created_at
  from orders
  where tracking_token = token
$$ language sql stable security definer;
