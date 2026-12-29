"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/pedidos", label: "Pedidos" },
  { href: "/cardapio", label: "Cardápio" },
  { href: "/configuracoes", label: "Configurações" },
];

export function PainelNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-4 text-sm">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "border-b-2 border-transparent pb-0.5 text-muted-foreground transition-colors hover:text-foreground",
            pathname?.startsWith(link.href) && "border-primary font-medium text-foreground",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
