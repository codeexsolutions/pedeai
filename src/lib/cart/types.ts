export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  basePrice: number;
  flavorNames: string[];
  flavorExtraPrice: number;
  crustName: string | null;
  crustPrice: number;
  addonNames: string[];
  addonsPrice: number;
  quantity: number;
  notes: string;
  unitPrice: number;
}

export function computeUnitPrice(
  item: Pick<
    CartItem,
    "basePrice" | "flavorExtraPrice" | "crustPrice" | "addonsPrice"
  >,
): number {
  return item.basePrice + item.flavorExtraPrice + item.crustPrice + item.addonsPrice;
}
