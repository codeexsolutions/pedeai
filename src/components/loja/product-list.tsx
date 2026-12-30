"use client";

import { useState } from "react";
import type { Category, Product, Flavor, Crust, Addon } from "@/types/catalog";
import { ProductDialog } from "./product-dialog";
import { CategoryPills } from "./category-pills";

export function ProductList({
  categories,
  products,
  flavors,
  crusts,
  addons,
}: {
  categories: Category[];
  products: Product[];
  flavors: Flavor[];
  crusts: Crust[];
  addons: Addon[];
}) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categoryIds = new Set(categories.map((c) => c.id));
  // Inclui também produtos cujo category_id aponta para uma categoria que não existe mais
  // (ex: categoria excluída), para não sumirem silenciosamente do cardápio.
  const uncategorized = products.filter((p) => !p.category_id || !categoryIds.has(p.category_id));
  const groups = [
    ...categories.map((category) => ({
      category,
      items: products.filter((p) => p.category_id === category.id),
    })),
    ...(uncategorized.length > 0 ? [{ category: null, items: uncategorized }] : []),
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex flex-col gap-5">
      <CategoryPills
        categories={groups
          .filter((g) => g.category)
          .map((g) => ({ id: g.category!.id, name: g.category!.name }))}
      />

      <div className="flex flex-col gap-7">
        {groups.map((group) => (
          <div
            key={group.category?.id ?? "sem-categoria"}
            id={group.category ? `categoria-${group.category.id}` : undefined}
            className="flex scroll-mt-20 flex-col gap-3"
          >
            <h2 className="inline-flex w-fit items-center gap-2 text-base font-extrabold text-foreground">
              <span className="h-4 w-1.5 rounded-full bg-primary" />
              {group.category?.name ?? "Outros"}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {group.items.map((product) => {
                const prices = product.product_variants.map((v) => v.price);
                const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

                return (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
                  >
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="aspect-square w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-primary/15 to-accent/40 text-4xl">
                        {product.is_pizza ? "🍕" : "🍽️"}
                      </div>
                    )}

                    <div className="flex flex-1 flex-col gap-1 p-2.5">
                      <p className="truncate text-sm font-bold text-foreground">{product.name}</p>
                      {product.description && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {product.description}
                        </p>
                      )}
                      <div className="mt-1 flex items-end justify-between gap-1">
                        <span className="text-xs font-bold leading-tight text-primary">
                          {prices.length > 1 && (
                            <span className="block text-[10px] font-medium text-muted-foreground">
                              a partir de
                            </span>
                          )}
                          R$ {minPrice.toFixed(2)}
                        </span>
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                          +
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <p className="text-sm text-muted-foreground">Cardápio ainda não disponível.</p>
      )}

      {selectedProduct && (
        <ProductDialog
          product={selectedProduct}
          flavors={flavors}
          crusts={crusts}
          addons={addons}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
