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
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCart } from "@/lib/cart/cart-context";
import { computeUnitPrice } from "@/lib/cart/types";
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
      key: crypto.randomUUID(),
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
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {variants.length > 1 && (
            <div className="flex flex-col gap-2">
              <Label>Tamanho</Label>
              <RadioGroup value={variantId} onValueChange={setVariantId}>
                {variants.map((v) => (
                  <label key={v.id} className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value={v.id} />
                    {v.name} — R$ {v.price.toFixed(2)}
                  </label>
                ))}
              </RadioGroup>
            </div>
          )}

          {product.is_pizza && (
            <>
              <div className="flex flex-col gap-2">
                <Label>
                  Sabores (até {MAX_FLAVORS}, escolha 2 para meio a meio)
                </Label>
                <div className="flex flex-col gap-1">
                  {flavors.map((flavor) => (
                    <label key={flavor.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={selectedFlavors.includes(flavor.id)}
                        onCheckedChange={() => toggleFlavor(flavor.id)}
                        disabled={
                          !selectedFlavors.includes(flavor.id) &&
                          selectedFlavors.length >= MAX_FLAVORS
                        }
                      />
                      {flavor.name}
                      {flavor.extra_price > 0 ? ` (+R$ ${flavor.extra_price.toFixed(2)})` : ""}
                    </label>
                  ))}
                  {flavors.length === 0 && (
                    <p className="text-xs text-muted-foreground">Nenhum sabor cadastrado.</p>
                  )}
                </div>
              </div>

              {crusts.length > 0 && (
                <div className="flex flex-col gap-2">
                  <Label>Borda</Label>
                  <RadioGroup value={crustId} onValueChange={setCrustId}>
                    <label className="flex items-center gap-2 text-sm">
                      <RadioGroupItem value="none" />
                      Sem borda recheada
                    </label>
                    {crusts.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value={c.id} />
                        {c.name} — R$ {c.price.toFixed(2)}
                      </label>
                    ))}
                  </RadioGroup>
                </div>
              )}

              {addons.length > 0 && (
                <div className="flex flex-col gap-2">
                  <Label>Adicionais</Label>
                  <div className="flex flex-col gap-1">
                    {addons.map((addon) => (
                      <label key={addon.id} className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={selectedAddons.includes(addon.id)}
                          onCheckedChange={() => toggleAddon(addon.id)}
                        />
                        {addon.name} — R$ {addon.price.toFixed(2)}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex items-center gap-3">
            <Label>Quantidade</Label>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              -
            </Button>
            <span>{quantity}</span>
            <Button variant="outline" size="icon-sm" onClick={() => setQuantity((q) => q + 1)}>
              +
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: sem cebola"
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleAdd} disabled={!canAdd} className="w-full justify-between">
            <span>Adicionar</span>
            <span>R$ {(unitPrice * quantity).toFixed(2)}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
