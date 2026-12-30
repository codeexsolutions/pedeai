"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

async function getEstablishmentId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");

  const { data: profile } = await supabase
    .from("profiles")
    .select("establishment_id, establishments(slug)")
    .eq("id", user.id)
    .single();

  if (!profile) throw new Error("Perfil não encontrado");
  const establishment = profile.establishments as unknown as { slug: string } | null;
  return {
    supabase,
    establishmentId: profile.establishment_id as string,
    slug: establishment?.slug ?? null,
  };
}

function revalidateCardapio(slug: string | null) {
  revalidatePath("/cardapio");
  if (slug) revalidatePath(`/loja/${slug}`);
}

// Garante que a categoria enviada pelo formulário realmente pertence ao
// estabelecimento do usuário — um category_id de outro estabelecimento (ex:
// sessão antiga em outra aba) não é barrado pela RLS de products, só a de
// categories, então sem essa checagem o produto fica com uma referência
// "órfã" que nunca aparece em nenhum cardápio.
async function resolveCategoryId(
  supabase: SupabaseClient,
  establishmentId: string,
  categoryId: string | null,
): Promise<string | null> {
  if (!categoryId) return null;
  const { data } = await supabase
    .from("categories")
    .select("id")
    .eq("id", categoryId)
    .eq("establishment_id", establishmentId)
    .maybeSingle();
  return data?.id ?? null;
}

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const { supabase, establishmentId, slug } = await getEstablishmentId();

  await supabase.from("categories").insert({ establishment_id: establishmentId, name });
  revalidateCardapio(slug);
}

export async function deleteCategory(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("categories").delete().eq("id", id);
  revalidateCardapio(slug);
}

export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const rawCategoryId = (formData.get("category_id") as string) || null;
  const imageUrl = (formData.get("image_url") as string) || null;
  const variantName = (formData.get("variant_name") as string) || "Único";
  const price = Number(formData.get("price"));
  const isPizza = formData.get("is_pizza") === "on";

  const { supabase, establishmentId, slug } = await getEstablishmentId();
  const categoryId = await resolveCategoryId(supabase, establishmentId, rawCategoryId);

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      establishment_id: establishmentId,
      category_id: categoryId,
      name,
      description,
      image_url: imageUrl,
      is_pizza: isPizza,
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

  revalidateCardapio(slug);
}

export async function updateProduct(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const rawCategoryId = (formData.get("category_id") as string) || null;
  const imageUrl = (formData.get("image_url") as string) || null;
  const isPizza = formData.get("is_pizza") === "on";

  const { supabase, establishmentId, slug } = await getEstablishmentId();
  const categoryId = await resolveCategoryId(supabase, establishmentId, rawCategoryId);

  const { error, data } = await supabase
    .from("products")
    .update({
      name,
      description,
      category_id: categoryId,
      image_url: imageUrl,
      is_pizza: isPizza,
    })
    .eq("id", id)
    .select("id");

  if (error) throw new Error(`Falha ao salvar: ${error.message}`);
  if (!data || data.length === 0) {
    throw new Error("Não foi possível salvar: produto não encontrado ou sem permissão.");
  }

  revalidateCardapio(slug);
}

export async function deleteProduct(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("products").delete().eq("id", id);
  revalidateCardapio(slug);
}

export async function toggleProductActive(formData: FormData) {
  const id = formData.get("id") as string;
  const isActive = formData.get("is_active") === "true";
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("products").update({ is_active: !isActive }).eq("id", id);
  revalidateCardapio(slug);
}

export async function addVariant(formData: FormData) {
  const productId = formData.get("product_id") as string;
  const name = formData.get("name") as string;
  const price = Number(formData.get("price"));
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("product_variants").insert({ product_id: productId, name, price });
  revalidateCardapio(slug);
}

export async function deleteVariant(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("product_variants").delete().eq("id", id);
  revalidateCardapio(slug);
}

export async function createFlavor(formData: FormData) {
  const name = formData.get("name") as string;
  const extraPrice = Number(formData.get("extra_price") || 0);
  const { supabase, establishmentId, slug } = await getEstablishmentId();

  await supabase
    .from("flavors")
    .insert({ establishment_id: establishmentId, name, extra_price: extraPrice });
  revalidateCardapio(slug);
}

export async function deleteFlavor(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("flavors").delete().eq("id", id);
  revalidateCardapio(slug);
}

export async function createCrust(formData: FormData) {
  const name = formData.get("name") as string;
  const price = Number(formData.get("price") || 0);
  const { supabase, establishmentId, slug } = await getEstablishmentId();

  await supabase.from("crusts").insert({ establishment_id: establishmentId, name, price });
  revalidateCardapio(slug);
}

export async function deleteCrust(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("crusts").delete().eq("id", id);
  revalidateCardapio(slug);
}

export async function createAddon(formData: FormData) {
  const name = formData.get("name") as string;
  const price = Number(formData.get("price") || 0);
  const { supabase, establishmentId, slug } = await getEstablishmentId();

  await supabase.from("addons").insert({ establishment_id: establishmentId, name, price });
  revalidateCardapio(slug);
}

export async function deleteAddon(formData: FormData) {
  const id = formData.get("id") as string;
  const { supabase, slug } = await getEstablishmentId();

  await supabase.from("addons").delete().eq("id", id);
  revalidateCardapio(slug);
}
