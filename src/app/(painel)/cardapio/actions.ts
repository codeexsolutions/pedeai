"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function getEstablishmentId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");

  const { data: profile } = await supabase
    .from("profiles")
    .select("establishment_id")
    .eq("id", user.id)
    .single();

  if (!profile) throw new Error("Perfil não encontrado");
  return { supabase, establishmentId: profile.establishment_id as string };
}

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const { supabase, establishmentId } = await getEstablishmentId();

  await supabase.from("categories").insert({ establishment_id: establishmentId, name });
  revalidatePath("/cardapio");
}

export async function deleteCategory(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase } = await getEstablishmentId();

  await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/cardapio");
}

export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const categoryId = (formData.get("category_id") as string) || null;
  const variantName = (formData.get("variant_name") as string) || "Único";
  const price = Number(formData.get("price"));

  const { supabase, establishmentId } = await getEstablishmentId();

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      establishment_id: establishmentId,
      category_id: categoryId,
      name,
      description,
    })
    .select("id")
    .single();

  if (!error && product) {
    await supabase.from("product_variants").insert({
      product_id: product.id,
      name: variantName,
      price,
    });
  }

  revalidatePath("/cardapio");
}

export async function deleteProduct(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase } = await getEstablishmentId();

  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/cardapio");
}

export async function toggleProductActive(formData: FormData) {
  const id = formData.get("id") as string;
  const isActive = formData.get("is_active") === "true";
  const { supabase } = await getEstablishmentId();

  await supabase.from("products").update({ is_active: !isActive }).eq("id", id);
  revalidatePath("/cardapio");
}

export async function addVariant(formData: FormData) {
  const productId = formData.get("product_id") as string;
  const name = formData.get("name") as string;
  const price = Number(formData.get("price"));
  const { supabase } = await getEstablishmentId();

  await supabase.from("product_variants").insert({ product_id: productId, name, price });
  revalidatePath("/cardapio");
}

export async function deleteVariant(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase } = await getEstablishmentId();

  await supabase.from("product_variants").delete().eq("id", id);
  revalidatePath("/cardapio");
}
