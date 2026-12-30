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
  is_pizza: boolean;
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

export interface Flavor {
  id: string;
  establishment_id: string;
  name: string;
  extra_price: number;
  is_active: boolean;
  sort_order: number;
}

export interface Crust {
  id: string;
  establishment_id: string;
  name: string;
  price: number;
  is_active: boolean;
  sort_order: number;
}

export interface Addon {
  id: string;
  establishment_id: string;
  name: string;
  price: number;
  is_active: boolean;
  sort_order: number;
}

export interface Establishment {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  delivery_fee: number;
  min_order_amount: number;
  opening_hours: string | null;
  logo_url: string | null;
  is_active: boolean;
  pix_key: string | null;
  pix_merchant_name: string | null;
  pix_city: string | null;
}
