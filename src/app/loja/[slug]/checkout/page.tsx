import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CheckoutForm } from "@/components/loja/checkout-form";

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: establishment } = await supabase
    .from("establishments")
    .select("id, slug, phone, delivery_fee, min_order_amount")
    .eq("slug", slug)
    .single();

  if (!establishment) notFound();

  return <CheckoutForm establishment={establishment} />;
}
