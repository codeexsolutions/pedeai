-- Suporte ao pedido do cliente: sabores (meio a meio), bordas, adicionais,
-- e acesso público (anon) para montar e acompanhar pedidos.

-- ---------------------------------------------------------------------
-- Catálogo de customização de pizza
-- ---------------------------------------------------------------------
create table flavors (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references establishments (id) on delete cascade,
  name text not null,
  extra_price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  sort_order int not null default 0
);

create table crusts (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references establishments (id) on delete cascade,
  name text not null,
  price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  sort_order int not null default 0
);

create table addons (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references establishments (id) on delete cascade,
  name text not null,
  price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  sort_order int not null default 0
);

-- Marca quais produtos são pizza (habilita meio a meio, borda e adicionais no pedido).
alter table products add column is_pizza boolean not null default false;

alter table flavors enable row level security;
alter table crusts enable row level security;
alter table addons enable row level security;

create policy "staff manages own flavors" on flavors
  for all using (establishment_id = auth_establishment_id())
  with check (establishment_id = auth_establishment_id());

create policy "staff manages own crusts" on crusts
  for all using (establishment_id = auth_establishment_id())
  with check (establishment_id = auth_establishment_id());

create policy "staff manages own addons" on addons
  for all using (establishment_id = auth_establishment_id())
  with check (establishment_id = auth_establishment_id());

-- Catálogo é público para leitura (card​ápio aberto, sem login).
create policy "public reads active establishments" on establishments
  for select using (is_active = true);

create policy "public reads active categories" on categories
  for select using (is_active = true);

create policy "public reads active products" on products
  for select using (is_active = true);

create policy "public reads variants of active products" on product_variants
  for select using (
    is_active = true
    and product_id in (select id from products where is_active = true)
  );

create policy "public reads active flavors" on flavors
  for select using (is_active = true);

create policy "public reads active crusts" on crusts
  for select using (is_active = true);

create policy "public reads active addons" on addons
  for select using (is_active = true);

-- ---------------------------------------------------------------------
-- Pedido público: qualquer pessoa pode criar um pedido para uma loja ativa.
-- ---------------------------------------------------------------------
create policy "public creates orders" on orders
  for insert
  with check (
    establishment_id in (select id from establishments where is_active = true)
  );

-- Restrito a pedidos recém-criados e ainda não confirmados, para reduzir a
-- janela em que alguém poderia inserir itens em um pedido de outra pessoa.
create policy "public creates order_items" on order_items
  for insert
  with check (
    order_id in (
      select id from orders
      where status = 'received' and created_at > now() - interval '5 minutes'
    )
  );

-- ---------------------------------------------------------------------
-- Acompanhamento público por token: função que não expõe a tabela inteira.
-- ---------------------------------------------------------------------
create function get_order_by_tracking_token(token uuid)
returns table (
  id uuid,
  customer_name text,
  fulfillment_type order_fulfillment_type,
  status order_status,
  total_amount numeric,
  created_at timestamptz
) as $$
  select id, customer_name, fulfillment_type, status, total_amount, created_at
  from orders
  where tracking_token = token
$$ language sql stable security definer;
