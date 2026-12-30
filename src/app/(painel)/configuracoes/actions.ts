"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateLogo, uploadEstablishmentLogo } from "@/lib/storage/logo";

export async function updateEstablishment(formData: FormData) {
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

  const name = formData.get("name") as string;
  const phone = (formData.get("phone") as string) || null;
  const deliveryFee = Number(formData.get("delivery_fee"));
  const minOrderAmount = Number(formData.get("min_order_amount"));
  const openingHours = (formData.get("opening_hours") as string) || null;
  const isActive = formData.get("is_active") === "on";
  const removeLogo = formData.get("remove_logo") === "on";
  const pixKey = (formData.get("pix_key") as string)?.trim() || null;
  const pixMerchantName = (formData.get("pix_merchant_name") as string)?.trim() || null;
  const pixCity = (formData.get("pix_city") as string)?.trim() || null;

  const updates: Record<string, unknown> = {
    name,
    phone,
    delivery_fee: deliveryFee,
    min_order_amount: minOrderAmount,
    opening_hours: openingHours,
    is_active: isActive,
    pix_key: pixKey,
    pix_merchant_name: pixMerchantName,
    pix_city: pixCity,
  };

  const logo = formData.get("logo") as File | null;
  if (logo && logo.size > 0) {
    const logoError = validateLogo(logo);
    if (logoError) throw new Error(logoError);

    const admin = createAdminClient();
    const logoUrl = await uploadEstablishmentLogo(admin, profile.establishment_id, logo);
    if (!logoUrl) throw new Error("Falha ao enviar a logo. Tente novamente.");
    updates.logo_url = logoUrl;
  } else if (removeLogo) {
    updates.logo_url = null;
  }

  const { error } = await supabase
    .from("establishments")
    .update(updates)
    .eq("id", profile.establishment_id);

  if (error) throw new Error(`Falha ao salvar: ${error.message}`);

  revalidatePath("/configuracoes");
  revalidatePath("/pedidos");
  revalidatePath("/loja/[slug]", "layout");
}
