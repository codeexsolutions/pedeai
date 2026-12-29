"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, ChevronRight } from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";

export function CartBar({ slug }: { slug: string }) {
  const { items, total } = useCart();
  const pathname = usePathname();

  if (items.length === 0) return null;
  if (pathname !== `/loja/${slug}`) return null;

  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed inset-x-0 bottom-16 z-30 px-3">
      <div className="mx-auto max-w-xl">
        <Link
          href={`/loja/${slug}/checkout`}
          className="flex items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-lg"
        >
          <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
            <ShoppingCart className="size-4" />
            <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary-foreground text-[0.6rem] font-bold text-primary">
              {quantity}
            </span>
          </span>
          <span className="flex-1 text-sm">
            Total: <span className="font-bold">R$ {total.toFixed(2)}</span>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-primary-foreground px-3 py-1.5 text-sm font-bold text-primary">
            Finalizar Pedido
            <ChevronRight className="size-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}
