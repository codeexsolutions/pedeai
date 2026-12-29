"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function CategoryPills({
  categories,
}: {
  categories: { id: string; name: string }[];
}) {
  const [active, setActive] = useState<string | null>(categories[0]?.id ?? null);

  if (categories.length <= 1) return null;

  function handleClick(id: string) {
    setActive(id);
    document.getElementById(`categoria-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => handleClick(category.id)}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
            active === category.id
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:border-primary/40",
          )}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
