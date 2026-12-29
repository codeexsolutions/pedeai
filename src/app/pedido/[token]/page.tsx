import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { COLUMNS } from "@/lib/orders";
import { AutoRefresh } from "@/components/auto-refresh";
import type { OrderStatus } from "@/types/order";

export default async function AcompanharPedidoPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: rows } = await supabase.rpc("get_order_by_tracking_token", { token });
  const order = rows?.[0];

  if (!order) notFound();

  const status = order.status as OrderStatus;
  const stepIndex = COLUMNS.findIndex((col) => col.statuses.includes(status));

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-6 p-4">
      <AutoRefresh />
      <h1 className="text-xl font-bold">Pedido de {order.customer_name}</h1>

      <div className="flex flex-col gap-2">
        {COLUMNS.filter((col) => col.key !== "completed" || status === "completed").map(
          (col, index) => {
            const isActive = index === stepIndex;
            const isDone = index < stepIndex;
            return (
              <div
                key={col.key}
                className={`flex items-center gap-3 rounded-lg border p-3 text-sm ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground font-semibold shadow-sm"
                    : isDone
                      ? "border-border bg-muted text-muted-foreground"
                      : "border-border text-muted-foreground"
                }`}
              >
                <span
                  className={`size-2 shrink-0 rounded-full ${
                    isActive ? "bg-primary-foreground" : isDone ? "bg-primary" : "bg-border"
                  }`}
                />
                {col.label}
              </div>
            );
          },
        )}
      </div>

      <p className="text-lg font-semibold text-primary">
        Total: R$ {Number(order.total_amount).toFixed(2)}
      </p>
    </div>
  );
}
