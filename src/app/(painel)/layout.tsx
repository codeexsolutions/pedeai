import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PainelShell } from "@/components/painel-shell";

export const metadata: Metadata = {
  title: "Painel",
};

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
    <PainelShell
      establishmentName={establishmentName}
      establishmentLogoUrl={establishmentLogoUrl}
      userEmail={user?.email ?? null}
    >
      {children}
    </PainelShell>
  );
}
