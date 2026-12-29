"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ChoiceCard } from "./choice-card";
import { useCart } from "@/lib/cart/cart-context";
import { setLastOrder } from "@/lib/cart/last-order";
import { createOrder, type CheckoutPayload } from "@/app/loja/[slug]/checkout/actions";

interface EstablishmentInfo {
  id: string;
  slug: string;
  phone: string | null;
  delivery_fee: number;
  min_order_amount: number;
}

export function CheckoutForm({ establishment }: { establishment: EstablishmentInfo }) {
  const { items, total, clear } = useCart();
  const router = useRouter();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"delivery" | "pickup">("delivery");
  const [addressStreet, setAddressStreet] = useState("");
  const [addressNumber, setAddressNumber] = useState("");
  const [addressNeighborhood, setAddressNeighborhood] = useState("");
  const [addressReference, setAddressReference] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "cash" | "card_on_delivery">("pix");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deliveryFee = fulfillmentType === "delivery" ? establishment.delivery_fee : 0;
  const grandTotal = total + deliveryFee;
  const belowMinimum = total < establishment.min_order_amount;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 pt-10 text-center">
        <span className="text-3xl">🛒</span>
        <p className="text-sm text-muted-foreground">Seu carrinho está vazio.</p>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (belowMinimum) {
      setError(`Pedido mínimo: R$ ${establishment.min_order_amount.toFixed(2)}`);
      return;
    }
    const phoneDigits = customerPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setError("Telefone inválido. Informe DDD + número (10 ou 11 dígitos).");
      return;
    }
    if (fulfillmentType === "delivery" && (!addressStreet || !addressNumber || !addressNeighborhood)) {
      setError("Preencha o endereço completo para entrega.");
      return;
    }

    setSubmitting(true);
    const payload: CheckoutPayload = {
      customerName,
      customerPhone: phoneDigits,
      fulfillmentType,
      addressStreet,
      addressNumber,
      addressNeighborhood,
      addressReference,
      paymentMethod,
    };

    const result = await createOrder(establishment.id, establishment.delivery_fee, payload, items);
    setSubmitting(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    setLastOrder(establishment.slug, result.trackingToken);
    clear();
    router.push(`/loja/${establishment.slug}/confirmado?token=${result.trackingToken}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <h1 className="text-xl font-extrabold">Finalizar pedido</h1>

      <Card className="border-border bg-card">
        <CardContent className="flex flex-col gap-2">
          <h2 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Seu pedido
          </h2>
          <ul className="flex flex-col gap-1.5 text-sm">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-3">
                <span className="text-foreground">
                  {item.quantity}x {item.productName}
                  {item.flavorNames.length > 0 ? ` (${item.flavorNames.join(" / ")})` : ""}
                </span>
                <span className="shrink-0 font-medium">
                  R$ {(item.unitPrice * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          {fulfillmentType === "delivery" && (
            <div className="flex justify-between border-t border-border pt-2 text-sm text-muted-foreground">
              <span>Taxa de entrega</span>
              <span>R$ {deliveryFee.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
            <span>Total</span>
            <span className="text-primary">R$ {grandTotal.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="customerName">Nome</Label>
          <Input
            id="customerName"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="customerPhone">Telefone</Label>
          <Input
            id="customerPhone"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="11999999999"
            required
          />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
          Entrega ou retirada?
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <ChoiceCard
            selected={fulfillmentType === "delivery"}
            onClick={() => setFulfillmentType("delivery")}
            title="🛵 Entrega"
          />
          <ChoiceCard
            selected={fulfillmentType === "pickup"}
            onClick={() => setFulfillmentType("pickup")}
            title="🏠 Retirada"
          />
        </div>
      </section>

      {fulfillmentType === "delivery" && (
        <section className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="flex flex-[2] flex-col gap-2">
              <Label htmlFor="street">Rua</Label>
              <Input id="street" value={addressStreet} onChange={(e) => setAddressStreet(e.target.value)} required />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="number">Número</Label>
              <Input id="number" value={addressNumber} onChange={(e) => setAddressNumber(e.target.value)} required />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="neighborhood">Bairro</Label>
            <Input
              id="neighborhood"
              value={addressNeighborhood}
              onChange={(e) => setAddressNeighborhood(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="reference">Ponto de referência (opcional)</Label>
            <Textarea
              id="reference"
              value={addressReference}
              onChange={(e) => setAddressReference(e.target.value)}
              className="resize-none"
            />
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <Label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
          Pagamento
        </Label>
        <div className="flex flex-col gap-2">
          <ChoiceCard
            selected={paymentMethod === "pix"}
            onClick={() => setPaymentMethod("pix")}
            title="Pix"
          />
          <ChoiceCard
            selected={paymentMethod === "cash"}
            onClick={() => setPaymentMethod("cash")}
            title="Dinheiro na entrega/retirada"
          />
          <ChoiceCard
            selected={paymentMethod === "card_on_delivery"}
            onClick={() => setPaymentMethod("card_on_delivery")}
            title="Cartão na entrega/retirada"
          />
        </div>
      </section>

      {belowMinimum && (
        <p className="text-sm text-destructive">
          Pedido mínimo: R$ {establishment.min_order_amount.toFixed(2)}
        </p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting || belowMinimum} size="lg" className="text-base">
        {submitting ? "Enviando..." : `Confirmar pedido — R$ ${grandTotal.toFixed(2)}`}
      </Button>
    </form>
  );
}
