"use client";

import { useState } from "react";
import type { Category, Product, Flavor, Crust, Addon } from "@/types/catalog";
import { ProductDialog } from "./product-dialog";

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

  const uncategorized = products.filter((p) => !p.category_id);
  const groups = [
    ...categories.map((category) => ({
      category,
      items: products.filter((p) => p.category_id === category.id),
    })),
    ...(uncategorized.length > 0 ? [{ category: null, items: uncategorized }] : []),
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex flex-col gap-7">
      {groups.map((group) => (
        <div key={group.category?.id ?? "sem-categoria"} className="flex flex-col gap-3">
          <h2 className="inline-flex w-fit items-center gap-2 text-base font-extrabold text-foreground">
            <span className="h-4 w-1.5 rounded-full bg-primary" />
            {group.category?.name ?? "Outros"}
          </h2>
          <div className="flex flex-col gap-3">
            {group.items.map((product) => {
              const prices = product.product_variants.map((v) => v.price);
              const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

              return (
                <button
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
                >
                  {product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="size-20 shrink-0 rounded-xl border border-border object-cover"
                    />
                  ) : (
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/40 text-3xl">
                      {product.is_pizza ? "🍕" : "🍽️"}
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate font-bold text-foreground">{product.name}</p>
                    {product.description && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {product.description}
                      </p>
                    )}
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-sm font-bold text-primary">
                        {prices.length > 1 ? "a partir de " : ""}R$ {minPrice.toFixed(2)}
                      </span>
                      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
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
