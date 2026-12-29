import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let establishmentName: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("establishment_id, establishments(name)")
      .eq("id", user.id)
      .single();
    establishmentName = (profile?.establishments as unknown as { name: string } | null)?.name ?? null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="flex items-center justify-between border-b bg-background px-6 py-3">
        <div className="flex items-center gap-6">
          <span className="font-semibold">{establishmentName ?? "PedeAI"}</span>
          <nav className="flex gap-4 text-sm">
            <Link href="/pedidos">Pedidos</Link>
            <Link href="/cardapio">Cardápio</Link>
            <Link href="/configuracoes">Configurações</Link>
          </nav>
        </div>
        <LogoutButton />
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
}
