import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EstablishmentLogo } from "@/components/establishment-logo";
import { ToggleEstablishmentButton } from "./toggle-establishment-button";

export default async function AdminPage() {
  const admin = createAdminClient();

  const [{ data: establishments }, { data: products }, { data: orders }] = await Promise.all([
    admin
      .from("establishments")
      .select("id, name, slug, phone, logo_url, is_active, created_at")
      .order("created_at", { ascending: false }),
    admin.from("products").select("id, establishment_id"),
    admin.from("orders").select("id, establishment_id"),
  ]);

  const productCounts = new Map<string, number>();
  for (const p of products ?? []) {
    productCounts.set(p.establishment_id, (productCounts.get(p.establishment_id) ?? 0) + 1);
  }
  const orderCounts = new Map<string, number>();
  for (const o of orders ?? []) {
    orderCounts.set(o.establishment_id, (orderCounts.get(o.establishment_id) ?? 0) + 1);
  }

  const list = establishments ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">Pizzarias cadastradas</h2>
        <p className="text-sm text-muted-foreground">
          {list.length} estabelecimento{list.length === 1 ? "" : "s"} no sistema
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {list.map((est) => (
          <Card key={est.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <EstablishmentLogo
                    name={est.name}
                    logoUrl={est.logo_url}
                    className="size-10 text-sm"
                  />
                  <div>
                    <CardTitle className="text-base">{est.name}</CardTitle>
                    <a
                      href={`/loja/${est.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary underline underline-offset-2"
                    >
                      /loja/{est.slug}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      est.is_active
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {est.is_active ? "Ativa" : "Pausada"}
                  </span>
                  <ToggleEstablishmentButton id={est.id} isActive={est.is_active} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span>📱 {est.phone ?? "sem telefone"}</span>
                <span>🍽️ {productCounts.get(est.id) ?? 0} produtos</span>
                <span>🧾 {orderCounts.get(est.id) ?? 0} pedidos</span>
                <span>📅 cadastrada em {new Date(est.created_at).toLocaleDateString("pt-BR")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum estabelecimento cadastrado ainda.</p>
        )}
      </div>
    </div>
  );
}
