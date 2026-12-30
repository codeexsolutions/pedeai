"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Category, Product } from "@/types/catalog";
import {
  updateProduct,
  deleteProduct,
  toggleProductActive,
  addVariant,
  deleteVariant,
} from "./actions";

export function ProductCard({
  product,
  categories,
}: {
  product: Product;
  categories: Category[];
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  return (
    <Card>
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditError("");
                setEditOpen(true);
              }}
            >
              Editar
            </Button>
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

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar produto</DialogTitle>
          </DialogHeader>
          <form
            action={async (formData) => {
              setSaving(true);
              setEditError("");
              try {
                await updateProduct(formData);
                setEditOpen(false);
                router.refresh();
              } catch (err) {
                setEditError(err instanceof Error ? err.message : "Falha ao salvar.");
              } finally {
                setSaving(false);
              }
            }}
            className="flex flex-col gap-3"
          >
            <input type="hidden" name="id" value={product.id} />

            <div className="flex flex-col gap-2">
              <Label htmlFor={`name-${product.id}`}>Nome</Label>
              <Input
                id={`name-${product.id}`}
                name="name"
                defaultValue={product.name}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor={`description-${product.id}`}>Descrição (opcional)</Label>
              <Input
                id={`description-${product.id}`}
                name="description"
                defaultValue={product.description ?? ""}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor={`image_url-${product.id}`}>URL da imagem (opcional)</Label>
              <Input
                id={`image_url-${product.id}`}
                name="image_url"
                type="url"
                defaultValue={product.image_url ?? ""}
                placeholder="https://..."
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor={`category_id-${product.id}`}>Categoria</Label>
              <select
                id={`category_id-${product.id}`}
                name="category_id"
                defaultValue={product.category_id ?? ""}
                className="h-9 rounded-md border bg-background px-3 text-sm"
              >
                <option value="">Sem categoria</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                id={`is_pizza-${product.id}`}
                name="is_pizza"
                type="checkbox"
                defaultChecked={product.is_pizza}
                className="h-4 w-4"
              />
              <Label htmlFor={`is_pizza-${product.id}`}>
                É pizza (permite sabores, meio a meio, borda e adicionais)
              </Label>
            </div>

            {editError && <p className="text-sm text-destructive">{editError}</p>}

            <DialogFooter>
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
