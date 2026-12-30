import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { CartProvider } from "@/lib/cart/cart-context";
import { CartBar } from "@/components/loja/cart-bar";
import { BottomNav } from "@/components/loja/bottom-nav";
import { HeaderCartButton } from "@/components/loja/header-cart-button";
import { InstallPrompt } from "@/components/loja/install-prompt";
import { EstablishmentLogo } from "@/components/establishment-logo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: establishment } = await supabase
    .from("establishments")
    .select("name")
    .eq("slug", slug)
    .single();

  return {
    title: establishment?.name ?? "PedeAI",
    manifest: `/loja/${slug}/manifest.webmanifest`,
  };
}

export default async function LojaLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: establishment } = await supabase
    .from("establishments")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!establishment) notFound();

  return (
    <CartProvider establishmentSlug={slug}>
      <div className="mx-auto flex min-h-screen max-w-xl flex-col bg-muted/40">
        <header className="flex items-center gap-3 rounded-b-3xl bg-primary px-5 py-5 text-primary-foreground shadow-lg">
          <EstablishmentLogo
            name={establishment.name}
            logoUrl={establishment.logo_url}
            className="size-12 shrink-0 border-2 border-primary-foreground/30 bg-primary-foreground/15 text-base"
          />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold tracking-tight">
              {establishment.name}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-primary-foreground/90">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Aberto agora
            </p>
            {establishment.opening_hours && (
              <p className="mt-0.5 text-xs text-primary-foreground/75">
                {establishment.opening_hours}
              </p>
            )}
          </div>
          <HeaderCartButton slug={slug} />
        </header>
        <InstallPrompt establishmentName={establishment.name} />
        <main className="flex-1 p-4 pb-36">{children}</main>
        <CartBar slug={slug} />
        <BottomNav slug={slug} />
      </div>
    </CartProvider>
  );
}
