import { createClient } from "@/lib/supabase/server";

function inferImageType(url: string) {
  if (url.endsWith(".png")) return "image/png";
  if (url.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: establishment } = await supabase
    .from("establishments")
    .select("name, logo_url")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  const name = establishment?.name ?? "PedeAI";
  const icons = establishment?.logo_url
    ? [
        { src: establishment.logo_url, sizes: "192x192", type: inferImageType(establishment.logo_url) },
        { src: establishment.logo_url, sizes: "512x512", type: inferImageType(establishment.logo_url) },
      ]
    : [
        { src: "/pwa-fallback-icon", sizes: "192x192", type: "image/png" },
        { src: "/pwa-fallback-icon", sizes: "512x512", type: "image/png" },
      ];

  const manifest = {
    name,
    short_name: name.slice(0, 20),
    description: `Peça online em ${name}`,
    start_url: `/loja/${slug}`,
    scope: `/loja/${slug}`,
    display: "standalone",
    background_color: "#fdfaf7",
    theme_color: "#c0392b",
    icons,
  };

  return Response.json(manifest, {
    headers: { "Content-Type": "application/manifest+json" },
  });
}
