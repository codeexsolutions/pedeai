"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/cart-context";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CartBar({ slug }: { slug: string }) {
  const { items, total } = useCart();

  if (items.length === 0) return null;

  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="sticky bottom-0 border-t border-border bg-background/95 p-3 backdrop-blur">
      <Link
        href={`/loja/${slug}/checkout`}
        className={cn(buttonVariants({ size: "lg" }), "flex w-full justify-between text-base shadow-lg")}
      >
        <span className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary-foreground/20 text-xs font-bold">
            {quantity}
          </span>
          Ver carrinho
        </span>
        <span className="font-bold">R$ {total.toFixed(2)}</span>
      </Link>
    </div>
  );
}
