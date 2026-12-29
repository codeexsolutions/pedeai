import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { COLUMNS, STATUS_LABELS } from "@/lib/orders";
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
      <h1 className="text-lg font-semibold">Pedido de {order.customer_name}</h1>

      <div className="flex flex-col gap-2">
        {COLUMNS.filter((col) => col.key !== "completed" || status === "completed").map(
          (col, index) => (
            <div
              key={col.key}
              className={`rounded-md border p-3 text-sm ${
                index === stepIndex ? "border-primary bg-primary/5 font-medium" : "text-muted-foreground"
              }`}
            >
              {col.label}
            </div>
          ),
        )}
      </div>

      <p className="text-sm">
        Status atual: <strong>{STATUS_LABELS[status]}</strong>
      </p>
      <p className="text-sm text-muted-foreground">Total: R$ {Number(order.total_amount).toFixed(2)}</p>
    </div>
  );
}
