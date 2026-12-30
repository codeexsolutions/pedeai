import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoField } from "@/components/painel/logo-field";
import { updateEstablishment } from "./actions";

export default async function ConfiguracoesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("establishment_id")
    .eq("id", user!.id)
    .single();

  const { data: establishment } = await supabase
    .from("establishments")
    .select("*")
    .eq("id", profile!.establishment_id)
    .single();

  if (!establishment) {
    return <p className="text-sm text-muted-foreground">Estabelecimento não encontrado.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">⚙️ Configurações</h1>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle className="text-base">Dados do estabelecimento</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateEstablishment} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" name="name" defaultValue={establishment.name} required />
            </div>

            <LogoField
              establishmentName={establishment.name}
              currentLogoUrl={establishment.logo_url}
            />

            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">Telefone / WhatsApp</Label>
              <Input
                id="phone"
                name="phone"
                defaultValue={establishment.phone ?? ""}
                placeholder="5511999999999"
              />
            </div>

            <div className="flex gap-3">
              <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor="delivery_fee">Taxa de entrega (R$)</Label>
                <Input
                  id="delivery_fee"
                  name="delivery_fee"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={establishment.delivery_fee}
                  required
                />
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor="min_order_amount">Pedido mínimo (R$)</Label>
                <Input
                  id="min_order_amount"
                  name="min_order_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={establishment.min_order_amount}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="opening_hours">Horário de funcionamento</Label>
              <Input
                id="opening_hours"
                name="opening_hours"
                defaultValue={establishment.opening_hours ?? ""}
                placeholder="Ex: Ter-Dom 18h-23h"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="is_active"
                name="is_active"
                type="checkbox"
                defaultChecked={establishment.is_active}
                className="h-4 w-4"
              />
              <Label htmlFor="is_active">Loja aberta para receber pedidos</Label>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
              <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                Pix (QR code na tela do cliente)
              </p>

              <div className="flex flex-col gap-2">
                <Label htmlFor="pix_key">Chave Pix</Label>
                <Input
                  id="pix_key"
                  name="pix_key"
                  defaultValue={establishment.pix_key ?? ""}
                  placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória"
                />
              </div>

              <div className="flex gap-3">
                <div className="flex flex-1 flex-col gap-2">
                  <Label htmlFor="pix_merchant_name">Nome do recebedor</Label>
                  <Input
                    id="pix_merchant_name"
                    name="pix_merchant_name"
                    defaultValue={establishment.pix_merchant_name ?? ""}
                    placeholder={establishment.name}
                    maxLength={25}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <Label htmlFor="pix_city">Cidade</Label>
                  <Input
                    id="pix_city"
                    name="pix_city"
                    defaultValue={establishment.pix_city ?? ""}
                    placeholder="Ex: Fortaleza"
                    maxLength={15}
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Sem chave Pix cadastrada, o cliente não verá o QR code na confirmação do pedido.
              </p>
            </div>

            <Button type="submit" className="self-start">
              Salvar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
