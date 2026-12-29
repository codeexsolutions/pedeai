"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type SignupState = { error: string };

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2MB — limite obrigatório para não pesar no storage
const ALLOWED_LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function signUp(
  _prevState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const establishmentName = (formData.get("establishmentName") as string)?.trim();
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;
  const phone = (formData.get("phone") as string)?.trim() || null;

  if (!establishmentName || !email || !password) {
    return { error: "Preencha todos os campos obrigatórios." };
  }
  if (password.length < 6) {
    return { error: "A senha deve ter pelo menos 6 caracteres." };
  }
  if (password !== confirmPassword) {
    return { error: "As senhas não coincidem." };
  }

  const baseSlug = slugify(establishmentName);
  if (!baseSlug) {
    return { error: "Nome do estabelecimento inválido." };
  }

  const logo = formData.get("logo") as File | null;
  const hasLogo = logo && logo.size > 0;
  if (hasLogo) {
    if (!ALLOWED_LOGO_TYPES[logo.type]) {
      return { error: "Formato de imagem inválido. Use PNG, JPG ou WEBP." };
    }
    if (logo.size > MAX_LOGO_BYTES) {
      return { error: "A logo deve ter no máximo 2MB." };
    }
  }

  const admin = createAdminClient();

  const { data: existingSlugs } = await admin
    .from("establishments")
    .select("slug")
    .like("slug", `${baseSlug}%`);

  const takenSlugs = new Set((existingSlugs ?? []).map((row) => row.slug));
  let slug = baseSlug;
  let suffix = 1;
  while (takenSlugs.has(slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const { data: createdUser, error: createUserError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createUserError || !createdUser.user) {
    const message = createUserError?.message.includes("already been registered")
      ? "Este e-mail já está cadastrado."
      : "Não foi possível criar sua conta. Tente novamente.";
    return { error: message };
  }

  const userId = createdUser.user.id;

  const { data: establishment, error: establishmentError } = await admin
    .from("establishments")
    .insert({ name: establishmentName, slug, phone, is_active: true })
    .select("id")
    .single();

  if (establishmentError || !establishment) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Não foi possível criar o estabelecimento. Tente novamente." };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: userId,
    establishment_id: establishment.id,
    role: "owner",
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    await admin.from("establishments").delete().eq("id", establishment.id);
    return { error: "Não foi possível concluir o cadastro. Tente novamente." };
  }

  if (hasLogo) {
    const ext = ALLOWED_LOGO_TYPES[logo.type];
    const { error: uploadError } = await admin.storage
      .from("logos")
      .upload(`${establishment.id}/logo.${ext}`, logo, {
        contentType: logo.type,
        upsert: true,
      });

    if (!uploadError) {
      const { data: publicUrl } = admin.storage
        .from("logos")
        .getPublicUrl(`${establishment.id}/logo.${ext}`);
      await admin
        .from("establishments")
        .update({ logo_url: publicUrl.publicUrl })
        .eq("id", establishment.id);
    }
    // Falha no upload não bloqueia o cadastro: o estabelecimento fica com iniciais por enquanto.
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    redirect("/login");
  }

  redirect("/pedidos");
}
