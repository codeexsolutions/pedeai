"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, ShoppingBag, Receipt } from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";
import { getLastOrder } from "@/lib/cart/last-order";
import { cn } from "@/lib/utils";

export function BottomNav({ slug }: { slug: string }) {
  const pathname = usePathname();
  const { items } = useCart();
  const [lastOrderToken, setLastOrderToken] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com localStorage, fora do ciclo de render do React
    setLastOrderToken(getLastOrder(slug));
  }, [slug, pathname]);

  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const tabs: {
    href: string | null;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { href: `/loja/${slug}`, label: "Início", icon: Home },
    { href: `/loja/${slug}/checkout`, label: "Carrinho", icon: ShoppingBag, badge: quantity },
    {
      href: lastOrderToken ? `/pedido/${lastOrderToken}` : null,
      label: "Pedido",
      icon: Receipt,
    },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-16 max-w-xl items-stretch">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = !!tab.href && pathname === tab.href;
          const disabled = !tab.href;

          const content = (
            <div
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.68rem] font-medium",
                active
                  ? "text-primary"
                  : disabled
                    ? "text-muted-foreground/40"
                    : "text-muted-foreground",
              )}
            >
              <span className="relative">
                <Icon className="size-5" />
                {!!tab.badge && (
                  <span className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[0.6rem] font-bold text-primary-foreground">
                    {tab.badge}
                  </span>
                )}
              </span>
              {tab.label}
            </div>
          );

          if (disabled) {
            return (
              <div key={tab.label} className="flex flex-1" title="Você ainda não tem pedidos">
                {content}
              </div>
            );
          }

          return (
            <Link key={tab.label} href={tab.href!} className="flex flex-1">
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
