"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EstablishmentLogo } from "@/components/establishment-logo";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function LogoField({
  establishmentName,
  currentLogoUrl,
}: {
  establishmentName: string;
  currentLogoUrl: string | null;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [removeChecked, setRemoveChecked] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPreview(null);
    setError("");
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setError("Formato inválido. Use PNG, JPG ou WEBP.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError("A logo deve ter no máximo 2MB.");
      e.target.value = "";
      return;
    }
    setRemoveChecked(false);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="logo">Logo</Label>
      <div className="flex items-center gap-3">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Prévia da logo"
            className="size-12 shrink-0 rounded-full object-cover"
          />
        ) : (
          <EstablishmentLogo
            name={establishmentName}
            logoUrl={removeChecked ? null : currentLogoUrl}
            className="size-12 shrink-0 text-sm"
          />
        )}
        <Input
          id="logo"
          name="logo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleChange}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {currentLogoUrl && (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            name="remove_logo"
            checked={removeChecked}
            onChange={(e) => {
              setRemoveChecked(e.target.checked);
              if (e.target.checked) setPreview(null);
            }}
            className="h-4 w-4"
          />
          Remover logo atual (usar iniciais)
        </label>
      )}
      <p className="text-xs text-muted-foreground">PNG, JPG ou WEBP, máx. 2MB.</p>
    </div>
  );
}
