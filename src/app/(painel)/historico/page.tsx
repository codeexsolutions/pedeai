import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/orders";
import type { Order, OrderStatus } from "@/types/order";

export default async function HistoricoPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .in("status", ["completed", "cancelled"])
    .order("created_at", { ascending: false })
    .limit(100);

  const orderList = (orders as Order[]) ?? [];

  return (
    <div>
      <h1 className="mb-5 text-xl font-bold">🧾 Histórico de pedidos</h1>

      <div className="flex flex-col gap-3">
        {orderList.map((order) => (
          <Card key={order.id} className="border-border bg-card">
            <CardContent className="flex items-center justify-between gap-4 py-2">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold">
                    #{order.id.slice(0, 4).toUpperCase()}
                  </span>
                  <span className="text-sm font-medium">{order.customer_name}</span>
                  <Badge
                    variant="secondary"
                    className={
                      order.status === "cancelled"
                        ? "bg-destructive/15 text-destructive"
                        : "bg-emerald-500/15 text-emerald-400"
                    }
                  >
                    {STATUS_LABELS[order.status as OrderStatus]}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(order.created_at).toLocaleString("pt-BR")} ·{" "}
                  {order.order_items.length}{" "}
                  {order.order_items.length === 1 ? "item" : "itens"}
                </p>
              </div>
              <span className="text-sm font-bold text-emerald-500">
                R$ {order.total_amount.toFixed(2)}
              </span>
            </CardContent>
          </Card>
        ))}

        {orderList.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum pedido finalizado ainda.</p>
        )}
      </div>
    </div>
  );
}
