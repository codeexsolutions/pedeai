"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCart } from "@/lib/cart/cart-context";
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
    return <p className="text-sm text-muted-foreground">Seu carrinho está vazio.</p>;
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

    clear();
    router.push(`/loja/${establishment.slug}/confirmado?token=${result.trackingToken}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">Seu pedido</h2>
        <ul className="flex flex-col gap-1 text-sm">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between">
              <span>
                {item.quantity}x {item.productName}
                {item.flavorNames.length > 0 ? ` (${item.flavorNames.join(" / ")})` : ""}
              </span>
              <span>R$ {(item.unitPrice * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        {fulfillmentType === "delivery" && (
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Taxa de entrega</span>
            <span>R$ {deliveryFee.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-semibold">
          <span>Total</span>
          <span>R$ {grandTotal.toFixed(2)}</span>
        </div>
      </div>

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

      <div className="flex flex-col gap-2">
        <Label>Entrega ou retirada?</Label>
        <RadioGroup
          value={fulfillmentType}
          onValueChange={(v) => setFulfillmentType(v as "delivery" | "pickup")}
        >
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="delivery" />
            Entrega
          </label>
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="pickup" />
            Retirada no balcão
          </label>
        </RadioGroup>
      </div>

      {fulfillmentType === "delivery" && (
        <div className="flex flex-col gap-3">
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
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label>Pagamento</Label>
        <RadioGroup
          value={paymentMethod}
          onValueChange={(v) => setPaymentMethod(v as "pix" | "cash" | "card_on_delivery")}
        >
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="pix" />
            Pix
          </label>
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="cash" />
            Dinheiro na entrega/retirada
          </label>
          <label className="flex items-center gap-2 text-sm">
            <RadioGroupItem value="card_on_delivery" />
            Cartão na entrega/retirada
          </label>
        </RadioGroup>
      </div>

      {belowMinimum && (
        <p className="text-sm text-destructive">
          Pedido mínimo: R$ {establishment.min_order_amount.toFixed(2)}
        </p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting || belowMinimum}>
        {submitting ? "Enviando..." : `Confirmar pedido — R$ ${grandTotal.toFixed(2)}`}
      </Button>
    </form>
  );
}
