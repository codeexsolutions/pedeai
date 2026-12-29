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
    <div className="sticky bottom-0 border-t bg-background p-3">
      <Link
        href={`/loja/${slug}/checkout`}
        className={cn(buttonVariants(), "flex w-full justify-between")}
      >
        <span>
          {quantity} {quantity === 1 ? "item" : "itens"}
        </span>
        <span>R$ {total.toFixed(2)}</span>
      </Link>
    </div>
  );
}
