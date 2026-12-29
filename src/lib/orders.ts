import type { OrderStatus, FulfillmentType } from "@/types/order";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  received: "Recebido",
  confirmed: "Confirmado",
  preparing: "Preparando",
  out_for_delivery: "Saiu para entrega",
  ready_for_pickup: "Pronto para retirada",
  completed: "Finalizado",
  cancelled: "Cancelado",
};

export const COLUMNS: {
  key: string;
  label: string;
  statuses: OrderStatus[];
  accent: string;
}[] = [
  { key: "received", label: "Recebida", statuses: ["received"], accent: "blue" },
  { key: "confirmed", label: "Confirmada", statuses: ["confirmed"], accent: "amber" },
  { key: "preparing", label: "Em preparo", statuses: ["preparing"], accent: "orange" },
  {
    key: "dispatch",
    label: "A caminho / Pronta",
    statuses: ["out_for_delivery", "ready_for_pickup"],
    accent: "emerald",
  },
  { key: "completed", label: "Finalizada", statuses: ["completed"], accent: "slate" },
];

export function getNextStatus(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
): OrderStatus | null {
  switch (status) {
    case "received":
      return "confirmed";
    case "confirmed":
      return "preparing";
    case "preparing":
      return fulfillmentType === "delivery" ? "out_for_delivery" : "ready_for_pickup";
    case "out_for_delivery":
    case "ready_for_pickup":
      return "completed";
    default:
      return null;
  }
}

export function getNextActionLabel(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
): string | null {
  const next = getNextStatus(status, fulfillmentType);
  if (!next) return null;

  const actionLabels: Record<OrderStatus, string> = {
    received: "",
    confirmed: "Confirmar pedido",
    preparing: "Iniciar preparo",
    out_for_delivery: "Saiu para entrega",
    ready_for_pickup: "Pronto para retirada",
    completed: "Finalizar",
    cancelled: "",
  };

  return actionLabels[next];
}
