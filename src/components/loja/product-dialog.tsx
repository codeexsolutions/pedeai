"use client";

import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/lib/cart/cart-context";
import { computeUnitPrice } from "@/lib/cart/types";
import { ChoiceCard } from "./choice-card";
import type { Product, Flavor, Crust, Addon } from "@/types/catalog";

const MAX_FLAVORS = 2;

export function ProductDialog({
  product,
  flavors,
  crusts,
  addons,
  onClose,
}: {
  product: Product;
  flavors: Flavor[];
  crusts: Crust[];
  addons: Addon[];
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const variants = product.product_variants;

  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [crustId, setCrustId] = useState<string>("none");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const variant = variants.find((v) => v.id === variantId);
  const crust = crusts.find((c) => c.id === crustId);

  const flavorExtraPrice = useMemo(() => {
    const chosen = flavors.filter((f) => selectedFlavors.includes(f.id));
    return chosen.length > 0 ? Math.max(...chosen.map((f) => f.extra_price)) : 0;
  }, [flavors, selectedFlavors]);

  const addonsPrice = useMemo(
    () =>
      addons
        .filter((a) => selectedAddons.includes(a.id))
        .reduce((sum, a) => sum + a.price, 0),
    [addons, selectedAddons],
  );

  const unitPrice = computeUnitPrice({
    basePrice: variant?.price ?? 0,
    flavorExtraPrice,
    crustPrice: crust?.price ?? 0,
    addonsPrice,
  });

  function toggleFlavor(id: string) {
    setSelectedFlavors((prev) => {
      if (prev.includes(id)) return prev.filter((f) => f !== id);
      if (prev.length >= MAX_FLAVORS) return prev;
      return [...prev, id];
    });
  }

  function toggleAddon(id: string) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  }

  function handleAdd() {
    if (!variant) return;
    if (product.is_pizza && selectedFlavors.length === 0) return;

    addItem({
      key: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      productId: product.id,
      productName: product.name,
      variantId: variant.id,
      variantName: variant.name,
      basePrice: variant.price,
      flavorNames: flavors.filter((f) => selectedFlavors.includes(f.id)).map((f) => f.name),
      flavorExtraPrice,
      crustName: crust?.name ?? null,
      crustPrice: crust?.price ?? 0,
      addonNames: addons.filter((a) => selectedAddons.includes(a.id)).map((a) => a.name),
      addonsPrice,
      quantity,
      notes,
      unitPrice,
    });
    onClose();
  }

  const canAdd = !!variant && (!product.is_pizza || selectedFlavors.length > 0);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] gap-0 overflow-y-auto p-0 sm:max-w-md">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle className="text-lg">{product.name}</DialogTitle>
          {product.description && (
            <p className="text-sm text-muted-foreground">{product.description}</p>
          )}
        </DialogHeader>

        <div className="flex flex-col gap-5 px-5 py-4">
          {variants.length > 1 && (
            <section className="flex flex-col gap-2">
              <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                Tamanho
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {variants.map((v) => (
                  <ChoiceCard
                    key={v.id}
                    selected={variantId === v.id}
                    onClick={() => setVariantId(v.id)}
                    title={v.name}
                    subtitle={`R$ ${v.price.toFixed(2)}`}
                  />
                ))}
              </div>
            </section>
          )}

          {product.is_pizza && (
            <>
              <section className="flex flex-col gap-2">
                <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                  Sabores — escolha até {MAX_FLAVORS} (2 = meio a meio)
                </Label>
                <div className="flex flex-col gap-2">
                  {flavors.map((flavor) => (
                    <ChoiceCard
                      key={flavor.id}
                      selected={selectedFlavors.includes(flavor.id)}
                      onClick={() => toggleFlavor(flavor.id)}
                      disabled={
                        !selectedFlavors.includes(flavor.id) &&
                        selectedFlavors.length >= MAX_FLAVORS
                      }
                      title={flavor.name}
                      subtitle={flavor.extra_price > 0 ? `+R$ ${flavor.extra_price.toFixed(2)}` : undefined}
                    />
                  ))}
                  {flavors.length === 0 && (
                    <p className="text-xs text-muted-foreground">Nenhum sabor cadastrado.</p>
                  )}
                </div>
              </section>

              {crusts.length > 0 && (
                <section className="flex flex-col gap-2">
                  <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Borda
                  </Label>
                  <div className="flex flex-col gap-2">
                    <ChoiceCard
                      selected={crustId === "none"}
                      onClick={() => setCrustId("none")}
                      title="Sem borda recheada"
                    />
                    {crusts.map((c) => (
                      <ChoiceCard
                        key={c.id}
                        selected={crustId === c.id}
                        onClick={() => setCrustId(c.id)}
                        title={c.name}
                        subtitle={`+R$ ${c.price.toFixed(2)}`}
                      />
                    ))}
                  </div>
                </section>
              )}

              {addons.length > 0 && (
                <section className="flex flex-col gap-2">
                  <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Adicionais
                  </Label>
                  <div className="flex flex-col gap-2">
                    {addons.map((addon) => (
                      <ChoiceCard
                        key={addon.id}
                        selected={selectedAddons.includes(addon.id)}
                        onClick={() => toggleAddon(addon.id)}
                        title={addon.name}
                        subtitle={`+R$ ${addon.price.toFixed(2)}`}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          <section className="flex items-center justify-between">
            <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Quantidade
            </Label>
            <div className="flex items-center gap-3 rounded-full border border-border px-1.5 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex size-7 items-center justify-center rounded-full text-lg font-bold text-foreground hover:bg-muted"
              >
                −
              </button>
              <span className="w-4 text-center font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex size-7 items-center justify-center rounded-full text-lg font-bold text-foreground hover:bg-muted"
              >
                +
              </button>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <Label htmlFor="notes" className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Observações
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: sem cebola"
              className="resize-none"
            />
          </section>
        </div>

        <DialogFooter className="border-t border-border p-4">
          <Button onClick={handleAdd} disabled={!canAdd} size="lg" className="w-full justify-between text-base">
            <span>Adicionar</span>
            <span>R$ {(unitPrice * quantity).toFixed(2)}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
