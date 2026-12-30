"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, UtensilsCrossed, Settings, LogOut, History } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { EstablishmentLogo } from "@/components/establishment-logo";

const LINKS = [
  { href: "/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/cardapio", label: "Cardápio", icon: UtensilsCrossed },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function PainelSidebar({
  establishmentName,
  establishmentLogoUrl,
  userEmail,
  onNavigate,
  closeButton,
}: {
  establishmentName: string | null;
  establishmentLogoUrl?: string | null;
  userEmail: string | null;
  onNavigate?: () => void;
  closeButton?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:w-60">
      <div className="flex items-center gap-2 px-5 py-5">
        <EstablishmentLogo
          name={establishmentName ?? "PedeAI"}
          logoUrl={establishmentLogoUrl}
          className="size-8 text-xs"
        />
        <span className="min-w-0 flex-1 truncate text-lg font-extrabold tracking-tight text-primary">
          {establishmentName ?? "PedeAI"}
        </span>
        {closeButton}
      </div>

      <div className="flex-1 px-3">
        <p className="px-2 pb-2 text-[0.65rem] font-bold tracking-widest text-muted-foreground uppercase">
          Navegação
        </p>
        <nav className="flex flex-col gap-1">
          {LINKS.map((link) => {
            const Icon = link.icon;
            const active = pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  active && "bg-primary/15 text-primary hover:bg-primary/15 hover:text-primary",
                )}
              >
                <Icon className="size-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 border-t border-sidebar-border px-4 py-4">
        <div className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
          {userEmail?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-sidebar-foreground">{userEmail}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
          title="Sair"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  );
}
