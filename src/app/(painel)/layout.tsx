import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { PainelNav } from "@/components/painel-nav";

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
    <div className="dark min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
        <div className="flex items-center gap-6">
          <span className="font-bold tracking-tight text-primary">
            🍕 {establishmentName ?? "PedeAI"}
          </span>
          <PainelNav />
        </div>
        <LogoutButton />
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
}
