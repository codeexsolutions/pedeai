"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.category?.id ?? "sem-categoria"} className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">{group.category?.name ?? "Outros"}</h2>
          {group.items.map((product) => {
            const prices = product.product_variants.map((v) => v.price);
            const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

            return (
              <Card key={product.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{product.name}</CardTitle>
                  {product.description && (
                    <p className="text-xs text-muted-foreground">{product.description}</p>
                  )}
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {prices.length > 1 ? "a partir de " : ""}R$ {minPrice.toFixed(2)}
                  </span>
                  <Button size="sm" onClick={() => setSelectedProduct(product)}>
                    Adicionar
                  </Button>
                </CardContent>
              </Card>
            );
          })}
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
