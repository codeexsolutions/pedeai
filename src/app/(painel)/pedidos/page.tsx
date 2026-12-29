import { createClient } from "@/lib/supabase/server";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import type { Order } from "@/types/order";

export default async function PedidosPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .neq("status", "cancelled")
    .order("created_at", { ascending: true });

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-xl font-bold">📋 Pedidos</h1>
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          Ao vivo
        </span>
      </div>
      <KanbanBoard initialOrders={(orders as Order[]) ?? []} />
    </div>
  );
}
