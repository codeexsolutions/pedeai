"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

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

  const { error } = await supabase
    .from("establishments")
    .update({
      name,
      phone,
      delivery_fee: deliveryFee,
      min_order_amount: minOrderAmount,
      opening_hours: openingHours,
      is_active: isActive,
    })
    .eq("id", profile.establishment_id);

  if (error) throw new Error(`Falha ao salvar: ${error.message}`);

  revalidatePath("/configuracoes");
  revalidatePath("/pedidos");
  revalidatePath("/loja/[slug]", "layout");
}
