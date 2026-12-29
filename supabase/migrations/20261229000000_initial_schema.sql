-- Schema inicial do PedeAI: estabelecimento, catálogo e pedidos.
-- Foco: suportar o painel operacional (kanban de pedidos) de pequenas/médias pizzarias.
-- Multitenant por establishment_id em todas as tabelas, preparado para SaaS futuro
-- sem implementar onboarding multitenant completo agora.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Estabelecimento
-- ---------------------------------------------------------------------
create table establishments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  phone text,
  delivery_fee numeric(10,2) not null default 0,
  min_order_amount numeric(10,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Perfil do usuário autenticado (dono/operador da pizzaria), ligado ao auth.users.
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  establishment_id uuid not null references establishments (id) on delete cascade,
  full_name text,
  role text not null default 'operator' check (role in ('owner', 'operator')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------
create table categories (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references establishments (id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references establishments (id) on delete cascade,
  category_id uuid references categories (id) on delete set null,
  name text not null,
  description text,
  image_url text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Variante de um produto (ex: tamanhos Pequena/Média/Grande), cada uma com preço próprio.
-- Produto sem variação (ex: refrigerante) tem uma única linha aqui.
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  name text not null,
  price numeric(10,2) not null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

-- ---------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------
create type order_fulfillment_type as enum ('delivery', 'pickup');

create type order_status as enum (
  'received',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'ready_for_pickup',
  'completed',
  'cancelled'
);

create type payment_method as enum ('pix', 'cash', 'card_on_delivery');

create table orders (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references establishments (id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  fulfillment_type order_fulfillment_type not null,
  address_street text,
  address_number text,
  address_neighborhood text,
  address_reference text,
  payment_method payment_method not null,
  status order_status not null default 'received',
  delivery_fee numeric(10,2) not null default 0,
  total_amount numeric(10,2) not null,
  notes text,
  tracking_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_establishment_status_idx on orders (establishment_id, status);
create unique index orders_tracking_token_idx on orders (tracking_token);

-- Item do pedido. Guarda snapshot de nome/preço (não depende do catálogo mudar depois)
-- e customizations em jsonb para sabores (meio a meio), borda e adicionais escolhidos.
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  product_id uuid references products (id) on delete set null,
  variant_id uuid references product_variants (id) on delete set null,
  product_name text not null,
  variant_name text,
  unit_price numeric(10,2) not null,
  quantity int not null default 1,
  customizations jsonb not null default '{}'::jsonb,
  notes text,
  subtotal numeric(10,2) not null
);

create index order_items_order_id_idx on order_items (order_id);

-- ---------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------
create function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger establishments_set_updated_at
  before update on establishments
  for each row execute function set_updated_at();

create trigger orders_set_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table establishments enable row level security;
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Helper: establishment_id do usuário autenticado.
create function auth_establishment_id() returns uuid as $$
  select establishment_id from profiles where id = auth.uid()
$$ language sql stable security definer;

create policy "profile sees own row" on profiles
  for select using (id = auth.uid());

create policy "staff sees own establishment" on establishments
  for select using (id = auth_establishment_id());

create policy "staff manages own categories" on categories
  for all using (establishment_id = auth_establishment_id())
  with check (establishment_id = auth_establishment_id());

create policy "staff manages own products" on products
  for all using (establishment_id = auth_establishment_id())
  with check (establishment_id = auth_establishment_id());

create policy "staff manages own product_variants" on product_variants
  for all using (
    product_id in (select id from products where establishment_id = auth_establishment_id())
  )
  with check (
    product_id in (select id from products where establishment_id = auth_establishment_id())
  );

create policy "staff manages own orders" on orders
  for all using (establishment_id = auth_establishment_id())
  with check (establishment_id = auth_establishment_id());

create policy "staff manages own order_items" on order_items
  for all using (
    order_id in (select id from orders where establishment_id = auth_establishment_id())
  )
  with check (
    order_id in (select id from orders where establishment_id = auth_establishment_id())
  );

-- Nota: quando o app do cliente for implementado, será necessário adicionar
-- policies de INSERT público (anon) em orders/order_items, e de SELECT público
-- restrito por tracking_token para a página de acompanhamento.
