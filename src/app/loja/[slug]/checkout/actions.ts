"use server";

import { createClient } from "@/lib/supabase/server";
import type { CartItem } from "@/lib/cart/types";

export interface CheckoutPayload {
  customerName: string;
  customerPhone: string;
  fulfillmentType: "delivery" | "pickup";
  addressStreet?: string;
  addressNumber?: string;
  addressNeighborhood?: string;
  addressReference?: string;
  paymentMethod: "pix" | "cash" | "card_on_delivery";
}

export async function createOrder(
  establishmentId: string,
  deliveryFee: number,
  payload: CheckoutPayload,
  items: CartItem[],
): Promise<{ trackingToken: string } | { error: string }> {
  if (items.length === 0) return { error: "Carrinho vazio." };

  const supabase = await createClient();

  const itemsTotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const fee = payload.fulfillmentType === "delivery" ? deliveryFee : 0;
  const totalAmount = itemsTotal + fee;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      establishment_id: establishmentId,
      customer_name: payload.customerName,
      customer_phone: payload.customerPhone,
      fulfillment_type: payload.fulfillmentType,
      address_street: payload.addressStreet || null,
      address_number: payload.addressNumber || null,
      address_neighborhood: payload.addressNeighborhood || null,
      address_reference: payload.addressReference || null,
      payment_method: payload.paymentMethod,
      delivery_fee: fee,
      total_amount: totalAmount,
    })
    .select("id, tracking_token")
    .single();

  if (orderError || !order) {
    return { error: "Não foi possível criar o pedido. Tente novamente." };
  }

  const orderItems = items.map((item) => ({
    order_id: order.id,
    product_id: item.productId,
    variant_id: item.variantId,
    product_name: item.productName,
    variant_name: item.variantName,
    unit_price: item.unitPrice,
    quantity: item.quantity,
    customizations: {
      flavors: item.flavorNames,
      crust: item.crustName,
      addons: item.addonNames,
    },
    notes: item.notes || null,
    subtotal: item.unitPrice * item.quantity,
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

  if (itemsError) {
    return { error: "Pedido criado, mas houve um erro ao salvar os itens." };
  }

  return { trackingToken: order.tracking_token as string };
}
