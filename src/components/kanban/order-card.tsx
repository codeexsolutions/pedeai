"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { getNextActionLabel, getNextStatus } from "@/lib/orders";
import type { Order, OrderStatus } from "@/types/order";

function timeSince(createdAt: string): string {
  const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h${minutes % 60}min`;
}

export function OrderCard({
  order,
  onStatusChange,
}: {
  order: Order;
  onStatusChange: (orderId: string, newStatus: OrderStatus) => void;
}) {
  const [updating, setUpdating] = useState(false);
  const nextStatus = getNextStatus(order.status, order.fulfillment_type);
  const actionLabel = getNextActionLabel(order.status, order.fulfillment_type);

  async function handleAdvance() {
    if (!nextStatus) return;
    setUpdating(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: nextStatus })
      .eq("id", order.id);
    setUpdating(false);
    if (!error) {
      onStatusChange(order.id, nextStatus);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{order.customer_name}</CardTitle>
          <Badge variant="secondary">{timeSince(order.created_at)}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{order.customer_phone}</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ul className="text-sm">
          {order.order_items.map((item) => (
            <li key={item.id}>
              {item.quantity}x {item.product_name}
              {item.variant_name ? ` (${item.variant_name})` : ""}
            </li>
          ))}
        </ul>

        {order.fulfillment_type === "delivery" ? (
          <p className="text-xs text-muted-foreground">
            Entrega: {order.address_street}, {order.address_number} -{" "}
            {order.address_neighborhood}
            {order.address_reference ? ` (${order.address_reference})` : ""}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Retirada no balcão</p>
        )}

        <p className="text-sm font-medium">R$ {order.total_amount.toFixed(2)}</p>

        {actionLabel && (
          <Button size="sm" onClick={handleAdvance} disabled={updating}>
            {updating ? "Atualizando..." : actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
