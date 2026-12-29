import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Category, Product, Flavor, Crust, Addon } from "@/types/catalog";
import {
  createCategory,
  deleteCategory,
  createProduct,
  deleteProduct,
  toggleProductActive,
  addVariant,
  deleteVariant,
  createFlavor,
  deleteFlavor,
  createCrust,
  deleteCrust,
  createAddon,
  deleteAddon,
} from "./actions";

export default async function CardapioPage() {
  const supabase = await createClient();

  const [
    { data: categories },
    { data: products },
    { data: flavors },
    { data: crusts },
    { data: addons },
  ] = await Promise.all([
    supabase.from("categories").select("*").order("name"),
    supabase
      .from("products")
      .select("*, product_variants(*)")
      .order("name"),
    supabase.from("flavors").select("*").order("name"),
    supabase.from("crusts").select("*").order("name"),
    supabase.from("addons").select("*").order("name"),
  ]);

  const categoryList = (categories as Category[]) ?? [];
  const productList = (products as Product[]) ?? [];
  const flavorList = (flavors as Flavor[]) ?? [];
  const crustList = (crusts as Crust[]) ?? [];
  const addonList = (addons as Addon[]) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">📋 Cardápio</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Categorias</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form action={createCategory} className="flex gap-2">
            <Input name="name" placeholder="Nome da categoria (ex: Pizzas)" required />
            <Button type="submit">Adicionar</Button>
          </form>

          <ul className="flex flex-col gap-1">
            {categoryList.map((category) => (
              <li key={category.id} className="flex items-center justify-between text-sm">
                <span>{category.name}</span>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={category.id} />
                  <Button type="submit" variant="ghost" size="sm">
                    Remover
                  </Button>
                </form>
              </li>
            ))}
            {categoryList.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhuma categoria ainda.</p>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Novo produto</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createProduct} className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" name="name" required placeholder="Ex: Pizza Calabresa" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Descrição (opcional)</Label>
              <Input id="description" name="description" placeholder="Ex: Molho, calabresa, cebola" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="image_url">URL da imagem (opcional)</Label>
              <Input
                id="image_url"
                name="image_url"
                type="url"
                placeholder="https://..."
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="category_id">Categoria</Label>
              <select
                id="category_id"
                name="category_id"
                className="h-9 rounded-md border bg-background px-3 text-sm"
              >
                <option value="">Sem categoria</option>
                {categoryList.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor="variant_name">Tamanho/variação</Label>
                <Input
                  id="variant_name"
                  name="variant_name"
                  placeholder="Ex: Grande (padrão: Único)"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor="price">Preço (R$)</Label>
                <Input id="price" name="price" type="number" step="0.01" min="0" required />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input id="is_pizza" name="is_pizza" type="checkbox" className="h-4 w-4" />
              <Label htmlFor="is_pizza">
                É pizza (permite sabores, meio a meio, borda e adicionais)
              </Label>
            </div>

            <Button type="submit" className="self-start">
              Criar produto
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {productList.map((product) => (
          <Card key={product.id}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  {product.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="size-12 shrink-0 rounded-md border border-border object-cover"
                    />
                  )}
                  <div>
                    <CardTitle className="text-base">
                      {product.name}
                      {product.is_pizza && (
                        <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-xs font-normal text-secondary-foreground">
                          pizza
                        </span>
                      )}
                    </CardTitle>
                    {product.description && (
                      <p className="text-xs text-muted-foreground">{product.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <form action={toggleProductActive}>
                    <input type="hidden" name="id" value={product.id} />
                    <input type="hidden" name="is_active" value={String(product.is_active)} />
                    <Button type="submit" variant="outline" size="sm">
                      {product.is_active ? "Pausar" : "Ativar"}
                    </Button>
                  </form>
                  <form action={deleteProduct}>
                    <input type="hidden" name="id" value={product.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      Excluir
                    </Button>
                  </form>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <ul className="flex flex-col gap-1">
                {product.product_variants.map((variant) => (
                  <li key={variant.id} className="flex items-center justify-between text-sm">
                    <span>
                      {variant.name} — R$ {variant.price.toFixed(2)}
                    </span>
                    <form action={deleteVariant}>
                      <input type="hidden" name="id" value={variant.id} />
                      <Button type="submit" variant="ghost" size="sm">
                        Remover
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>

              <form action={addVariant} className="flex items-end gap-2">
                <input type="hidden" name="product_id" value={product.id} />
                <div className="flex flex-col gap-1">
                  <Label className="text-xs">Nova variação</Label>
                  <Input name="name" placeholder="Ex: Média" className="h-8 w-32" required />
                </div>
                <Input
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Preço"
                  className="h-8 w-24"
                  required
                />
                <Button type="submit" size="sm" variant="secondary">
                  Adicionar
                </Button>
              </form>

              {!product.is_active && (
                <p className="text-xs text-muted-foreground">Pausado (não aparece no cardápio)</p>
              )}
            </CardContent>
          </Card>
        ))}
        {productList.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum produto cadastrado ainda.</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sabores de pizza</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <form action={createFlavor} className="flex gap-2">
              <Input name="name" placeholder="Ex: Calabresa" required />
              <Input
                name="extra_price"
                type="number"
                step="0.01"
                min="0"
                placeholder="Adicional (R$)"
                className="w-32"
              />
              <Button type="submit" size="sm">
                +
              </Button>
            </form>
            <ul className="flex flex-col gap-1">
              {flavorList.map((flavor) => (
                <li key={flavor.id} className="flex items-center justify-between text-sm">
                  <span>
                    {flavor.name}
                    {flavor.extra_price > 0 ? ` (+R$ ${flavor.extra_price.toFixed(2)})` : ""}
                  </span>
                  <form action={deleteFlavor}>
                    <input type="hidden" name="id" value={flavor.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      Remover
                    </Button>
                  </form>
                </li>
              ))}
              {flavorList.length === 0 && (
                <p className="text-xs text-muted-foreground">Nenhum sabor ainda.</p>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bordas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <form action={createCrust} className="flex gap-2">
              <Input name="name" placeholder="Ex: Catupiry" required />
              <Input
                name="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="Preço (R$)"
                className="w-32"
              />
              <Button type="submit" size="sm">
                +
              </Button>
            </form>
            <ul className="flex flex-col gap-1">
              {crustList.map((crust) => (
                <li key={crust.id} className="flex items-center justify-between text-sm">
                  <span>
                    {crust.name} — R$ {crust.price.toFixed(2)}
                  </span>
                  <form action={deleteCrust}>
                    <input type="hidden" name="id" value={crust.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      Remover
                    </Button>
                  </form>
                </li>
              ))}
              {crustList.length === 0 && (
                <p className="text-xs text-muted-foreground">Nenhuma borda ainda.</p>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Adicionais</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <form action={createAddon} className="flex gap-2">
              <Input name="name" placeholder="Ex: Bacon extra" required />
              <Input
                name="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="Preço (R$)"
                className="w-32"
              />
              <Button type="submit" size="sm">
                +
              </Button>
            </form>
            <ul className="flex flex-col gap-1">
              {addonList.map((addon) => (
                <li key={addon.id} className="flex items-center justify-between text-sm">
                  <span>
                    {addon.name} — R$ {addon.price.toFixed(2)}
                  </span>
                  <form action={deleteAddon}>
                    <input type="hidden" name="id" value={addon.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      Remover
                    </Button>
                  </form>
                </li>
              ))}
              {addonList.length === 0 && (
                <p className="text-xs text-muted-foreground">Nenhum adicional ainda.</p>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
