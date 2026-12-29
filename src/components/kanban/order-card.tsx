"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { getNextActionLabel, getNextStatus, COLUMNS } from "@/lib/orders";
import { COLUMN_ACCENT } from "@/lib/column-accent";
import type { Order, OrderStatus } from "@/types/order";

function timeSince(createdAt: string): string {
  const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h${minutes % 60}min`;
}

function orderNumber(id: string): string {
  return id.slice(0, 4).toUpperCase();
}

const ACTION_BUTTON_CLASS: Record<string, string> = {
  blue: "bg-blue-600 hover:bg-blue-600/90 text-white",
  amber: "bg-amber-600 hover:bg-amber-600/90 text-white",
  orange: "bg-orange-600 hover:bg-orange-600/90 text-white",
  emerald: "bg-emerald-600 hover:bg-emerald-600/90 text-white",
  slate: "bg-slate-600 hover:bg-slate-600/90 text-white",
};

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
  const targetColumn = nextStatus
    ? COLUMNS.find((col) => col.statuses.includes(nextStatus))
    : undefined;
  const buttonClass = targetColumn ? ACTION_BUTTON_CLASS[targetColumn.accent] : "";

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
    <Card className="border-border bg-background/60 py-3 gap-3">
      <CardHeader className="px-3 pb-0">
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm font-bold text-foreground">
            #{orderNumber(order.id)}
          </span>
          <Badge
            variant="secondary"
            className={
              timeSince(order.created_at).includes("h")
                ? "bg-destructive/15 text-destructive"
                : ""
            }
          >
            {timeSince(order.created_at)}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={
              order.fulfillment_type === "delivery"
                ? "rounded bg-blue-500/15 px-1.5 py-0.5 text-[0.65rem] font-semibold text-blue-400"
                : "rounded bg-violet-500/15 px-1.5 py-0.5 text-[0.65rem] font-semibold text-violet-400"
            }
          >
            {order.fulfillment_type === "delivery" ? "Entrega" : "Retirada"}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-3">
        <p className="text-sm font-semibold text-foreground">{order.customer_name}</p>
        <p className="text-xs text-muted-foreground">📞 {order.customer_phone}</p>

        {order.fulfillment_type === "delivery" ? (
          <p className="text-xs text-muted-foreground">
            📍 {order.address_street}, {order.address_number} - {order.address_neighborhood}
            {order.address_reference ? ` (${order.address_reference})` : ""}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">📍 Retirada no balcão</p>
        )}

        <ul className="text-xs text-muted-foreground">
          {order.order_items.map((item) => (
            <li key={item.id}>
              {item.quantity}x {item.product_name}
              {item.variant_name ? ` (${item.variant_name})` : ""}
            </li>
          ))}
        </ul>

        {order.notes && (
          <p className="rounded bg-amber-500/10 px-2 py-1 text-xs text-amber-400">
            ✎ {order.notes}
          </p>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-base font-bold text-emerald-500">
            R$ {order.total_amount.toFixed(2)}
          </span>
          {actionLabel && (
            <Button size="sm" onClick={handleAdvance} disabled={updating} className={buttonClass}>
              {updating ? "..." : `${actionLabel} →`}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
