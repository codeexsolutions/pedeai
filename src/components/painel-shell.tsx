"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { PainelSidebar } from "@/components/painel-sidebar";
import { EstablishmentLogo } from "@/components/establishment-logo";

export function PainelShell({
  establishmentName,
  establishmentLogoUrl,
  userEmail,
  children,
}: {
  establishmentName: string | null;
  establishmentLogoUrl: string | null;
  userEmail: string | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="dark flex h-screen flex-col overflow-hidden bg-background text-foreground lg:flex-row">
      <header className="flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 lg:hidden">
        <button
          onClick={() => setOpen(true)}
          className="flex size-9 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent"
          aria-label="Abrir menu"
        >
          <Menu className="size-5" />
        </button>
        <div className="flex min-w-0 items-center gap-2">
          <EstablishmentLogo
            name={establishmentName ?? "PedeAI"}
            logoUrl={establishmentLogoUrl}
            className="size-7 text-xs"
          />
          <span className="truncate text-sm font-extrabold tracking-tight text-primary">
            {establishmentName ?? "PedeAI"}
          </span>
        </div>
        <div className="size-9" />
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 max-w-[85%] shadow-xl">
            <PainelSidebar
              establishmentName={establishmentName}
              establishmentLogoUrl={establishmentLogoUrl}
              userEmail={userEmail}
              onNavigate={() => setOpen(false)}
              closeButton={
                <button
                  onClick={() => setOpen(false)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent"
                  aria-label="Fechar menu"
                >
                  <X className="size-4" />
                </button>
              }
            />
          </div>
        </div>
      )}

      <div className="hidden lg:flex">
        <PainelSidebar
          establishmentName={establishmentName}
          establishmentLogoUrl={establishmentLogoUrl}
          userEmail={userEmail}
        />
      </div>

      <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 lg:p-6">{children}</main>
    </div>
  );
}
