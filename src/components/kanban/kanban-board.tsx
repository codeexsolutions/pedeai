"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { COLUMNS } from "@/lib/orders";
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
    <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
      {COLUMNS.map((column) => {
        const columnOrders = orders
          .filter((order) => column.statuses.includes(order.status))
          .sort((a, b) => a.created_at.localeCompare(b.created_at));

        return (
          <div key={column.key} className="flex flex-col gap-2 rounded-lg bg-muted/40 p-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="flex items-center gap-2 text-sm font-medium text-foreground">
                <span
                  className={
                    column.key === "completed"
                      ? "size-2 rounded-full bg-muted-foreground/40"
                      : "size-2 rounded-full bg-primary"
                  }
                />
                {column.label}
              </h2>
              <span className="text-xs text-muted-foreground">{columnOrders.length}</span>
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
