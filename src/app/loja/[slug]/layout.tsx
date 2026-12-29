import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CartProvider } from "@/lib/cart/cart-context";
import { CartBar } from "@/components/loja/cart-bar";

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
        <header className="rounded-b-3xl bg-primary px-5 py-7 text-primary-foreground shadow-lg">
          <h1 className="text-2xl font-extrabold tracking-tight">🍕 {establishment.name}</h1>
          {establishment.opening_hours && (
            <p className="mt-1 text-sm text-primary-foreground/85">
              {establishment.opening_hours}
            </p>
          )}
        </header>
        <main className="flex-1 p-4 pb-24">{children}</main>
        <CartBar slug={slug} />
      </div>
    </CartProvider>
  );
}
