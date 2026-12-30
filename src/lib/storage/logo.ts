import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2MB — limite obrigatório para não pesar no storage
export const ALLOWED_LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function validateLogo(file: File): string | null {
  if (!ALLOWED_LOGO_TYPES[file.type]) {
    return "Formato de imagem inválido. Use PNG, JPG ou WEBP.";
  }
  if (file.size > MAX_LOGO_BYTES) {
    return "A logo deve ter no máximo 2MB.";
  }
  return null;
}

export async function uploadEstablishmentLogo(
  admin: SupabaseClient,
  establishmentId: string,
  file: File,
): Promise<string | null> {
  const ext = ALLOWED_LOGO_TYPES[file.type];
  const { error } = await admin.storage
    .from("logos")
    .upload(`${establishmentId}/logo.${ext}`, file, {
      contentType: file.type,
      upsert: true,
    });

  if (error) return null;

  const { data } = admin.storage.from("logos").getPublicUrl(`${establishmentId}/logo.${ext}`);
  return data.publicUrl;
}
