"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPlatformAdmin } from "@/lib/supabase/platform-admin";

async function requirePlatformAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await isPlatformAdmin(supabase, user.id))) {
    throw new Error("Não autorizado");
  }
}

export async function toggleEstablishmentActive(formData: FormData) {
  await requirePlatformAdmin();

  const id = formData.get("id") as string;
  const isActive = formData.get("is_active") === "true";

  const admin = createAdminClient();
  const { error } = await admin
    .from("establishments")
    .update({ is_active: !isActive })
    .eq("id", id);

  if (error) throw new Error(`Falha ao atualizar: ${error.message}`);

  revalidatePath("/admin");
}
