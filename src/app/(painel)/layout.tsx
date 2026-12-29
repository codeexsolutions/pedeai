import { createClient } from "@/lib/supabase/server";
import { PainelSidebar } from "@/components/painel-sidebar";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let establishmentName: string | null = null;
  let establishmentLogoUrl: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("establishment_id, establishments(name, logo_url)")
      .eq("id", user.id)
      .single();
    const establishment = profile?.establishments as unknown as {
      name: string;
      logo_url: string | null;
    } | null;
    establishmentName = establishment?.name ?? null;
    establishmentLogoUrl = establishment?.logo_url ?? null;
  }

  return (
    <div className="dark flex h-screen overflow-hidden bg-background text-foreground">
      <PainelSidebar
        establishmentName={establishmentName}
        establishmentLogoUrl={establishmentLogoUrl}
        userEmail={user?.email ?? null}
      />
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-6">{children}</main>
    </div>
  );
}
