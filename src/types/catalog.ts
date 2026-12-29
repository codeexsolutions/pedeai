export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  price: number;
  sort_order: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  establishment_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  product_variants: ProductVariant[];
}

export interface Category {
  id: string;
  establishment_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}
