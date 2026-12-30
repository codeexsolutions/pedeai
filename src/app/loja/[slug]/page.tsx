import { createClient } from "@/lib/supabase/server";
import { ProductList } from "@/components/loja/product-list";
import type { Category, Product, Flavor, Crust, Addon } from "@/types/catalog";

export default async function LojaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: establishment } = await supabase
    .from("establishments")
    .select("id")
    .eq("slug", slug)
    .single();

  if (!establishment) return null;

  const [
    { data: categories },
    { data: products },
    { data: flavors },
    { data: crusts },
    { data: addons },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("establishment_id", establishment.id)
      .order("sort_order"),
    supabase
      .from("products")
      .select("*, product_variants(*)")
      .eq("establishment_id", establishment.id)
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("flavors").select("*").eq("establishment_id", establishment.id),
    supabase.from("crusts").select("*").eq("establishment_id", establishment.id),
    supabase.from("addons").select("*").eq("establishment_id", establishment.id),
  ]);

  return (
    <ProductList
      categories={(categories as Category[]) ?? []}
      products={(products as Product[]) ?? []}
      flavors={(flavors as Flavor[]) ?? []}
      crusts={(crusts as Crust[]) ?? []}
      addons={(addons as Addon[]) ?? []}
    />
  );
}
