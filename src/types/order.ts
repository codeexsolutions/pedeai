export type OrderStatus =
  | "received"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "ready_for_pickup"
  | "completed"
  | "cancelled";

export type FulfillmentType = "delivery" | "pickup";

export type PaymentMethod = "pix" | "cash" | "card_on_delivery";

export interface OrderItem {
  id: string;
  order_id: string;
  product_name: string;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
  customizations: Record<string, unknown>;
  notes: string | null;
  subtotal: number;
}

export interface Order {
  id: string;
  establishment_id: string;
  customer_name: string;
  customer_phone: string;
  fulfillment_type: FulfillmentType;
  address_street: string | null;
  address_number: string | null;
  address_neighborhood: string | null;
  address_reference: string | null;
  payment_method: PaymentMethod;
  status: OrderStatus;
  delivery_fee: number;
  total_amount: number;
  notes: string | null;
  tracking_token: string;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
}
