"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { COLUMNS } from "@/lib/orders";
import { COLUMN_ACCENT } from "@/lib/column-accent";
import type { Order } from "@/types/order";
import { OrderCard } from "./order-card";

export function KanbanBoard({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("orders-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newOrder = { ...(payload.new as Order), order_items: [] };
            setOrders((prev) => [...prev, newOrder]);
          } else if (payload.eventType === "UPDATE") {
            setOrders((prev) =>
              prev.map((order) =>
                order.id === payload.new.id ? { ...order, ...(payload.new as Order) } : order,
              ),
            );
          } else if (payload.eventType === "DELETE") {
            setOrders((prev) => prev.filter((order) => order.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  function handleStatusChange(orderId: string, newStatus: Order["status"]) {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)),
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {COLUMNS.map((column) => {
        const columnOrders = orders
          .filter((order) => column.statuses.includes(order.status))
          .sort((a, b) => a.created_at.localeCompare(b.created_at));

        const accent = COLUMN_ACCENT[column.accent];

        return (
          <div
            key={column.key}
            className={`flex flex-col gap-3 rounded-lg border-t-4 bg-card p-3 ${accent.border}`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold tracking-wide text-foreground uppercase">
                {column.label}
              </h2>
              <span
                className={`flex size-5 items-center justify-center rounded-full text-xs font-semibold ${accent.badgeBg} ${accent.badgeText}`}
              >
                {columnOrders.length}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {columnOrders.map((order) => (
                <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
