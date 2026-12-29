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
      <h1 className="mb-4 text-xl font-semibold">Pedidos</h1>
      <KanbanBoard initialOrders={(orders as Order[]) ?? []} />
    </div>
  );
}
