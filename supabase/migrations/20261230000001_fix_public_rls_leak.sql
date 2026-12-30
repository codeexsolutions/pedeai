-- As políticas "public reads active X" foram criadas sem restrição de role,
-- então, por serem permissivas, se combinam com "OR" às políticas "staff
-- manages own X": qualquer usuário AUTENTICADO (dono/operador de QUALQUER
-- estabelecimento) acabava enxergando categorias/produtos/sabores/bordas/
-- adicionais de TODOS os estabelecimentos, não só o próprio, desde que a
-- linha estivesse com is_active = true. Restringindo essas políticas ao
-- papel "anon" (visitante não logado, que é o caso real do cardápio
-- público do cliente), o acesso de um dono autenticado volta a depender
-- só de auth_establishment_id().

drop policy "public reads active establishments" on establishments;
create policy "public reads active establishments" on establishments
  for select to anon using (is_active = true);

drop policy "public reads active categories" on categories;
create policy "public reads active categories" on categories
  for select to anon using (is_active = true);

drop policy "public reads active products" on products;
create policy "public reads active products" on products
  for select to anon using (is_active = true);

drop policy "public reads variants of active products" on product_variants;
create policy "public reads variants of active products" on product_variants
  for select to anon using (
    is_active = true
    and product_id in (select id from products where is_active = true)
  );

drop policy "public reads active flavors" on flavors;
create policy "public reads active flavors" on flavors
  for select to anon using (is_active = true);

drop policy "public reads active crusts" on crusts;
create policy "public reads active crusts" on crusts
  for select to anon using (is_active = true);

drop policy "public reads active addons" on addons;
create policy "public reads active addons" on addons
  for select to anon using (is_active = true);
