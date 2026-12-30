"use client";

import { Button } from "@/components/ui/button";
import { toggleEstablishmentActive } from "./actions";

export function ToggleEstablishmentButton({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  return (
    <form action={toggleEstablishmentActive}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="is_active" value={String(isActive)} />
      <Button type="submit" variant="outline" size="sm">
        {isActive ? "Pausar" : "Ativar"}
      </Button>
    </form>
  );
}
