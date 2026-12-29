"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";

export function HeaderCartButton({ slug }: { slug: string }) {
  const { items } = useCart();
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Link
      href={`/loja/${slug}/checkout`}
      className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15"
      aria-label="Ver carrinho"
    >
      <ShoppingCart className="size-5" />
      {quantity > 0 && (
        <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary-foreground text-[0.65rem] font-bold text-primary">
          {quantity}
        </span>
      )}
    </Link>
  );
}
