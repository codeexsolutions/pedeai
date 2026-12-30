import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/orders";
import { buildPixPayload } from "@/lib/pix/brcode";
import { PixPayment } from "@/components/loja/pix-payment";
import type { OrderStatus } from "@/types/order";

export default async function ConfirmadoPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { slug } = await params;
  const { token } = await searchParams;

  if (!token) notFound();

  const supabase = await createClient();

  const [{ data: establishment }, { data: orderRows }] = await Promise.all([
    supabase
      .from("establishments")
      .select("name, phone, pix_key, pix_merchant_name, pix_city")
      .eq("slug", slug)
      .single(),
    supabase.rpc("get_order_by_tracking_token", { token }),
  ]);

  const order = orderRows?.[0];
  if (!establishment || !order) notFound();

  const pixPayload =
    order.payment_method === "pix" && establishment.pix_key
      ? buildPixPayload({
          key: establishment.pix_key,
          merchantName: establishment.pix_merchant_name || establishment.name,
          merchantCity: establishment.pix_city || "BRASIL",
          amount: Number(order.total_amount),
          txId: order.id,
        })
      : null;

  const whatsappMessage = encodeURIComponent(
    `Olá, ${establishment.name}! Acabei de fazer um pedido pelo site.\nCliente: ${order.customer_name}\nTotal: R$ ${Number(order.total_amount).toFixed(2)}`,
  );
  const whatsappLink = establishment.phone
    ? `https://wa.me/${establishment.phone}?text=${whatsappMessage}`
    : null;

  return (
    <div className="flex flex-col items-center gap-3 pt-8 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-primary text-2xl text-primary-foreground">
        ✓
      </div>
      <h1 className="text-xl font-bold">Pedido enviado!</h1>
      <p className="text-sm text-muted-foreground">
        Status atual:{" "}
        <span className="font-medium text-foreground">
          {STATUS_LABELS[order.status as OrderStatus]}
        </span>
      </p>
      <p className="text-lg font-semibold text-primary">
        R$ {Number(order.total_amount).toFixed(2)}
      </p>

      {pixPayload && (
        <div className="w-full">
          <PixPayment payload={pixPayload} />
        </div>
      )}

      <div className="mt-4 flex w-full flex-col gap-3">
        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants(), "justify-center")}
          >
            Avisar a pizzaria pelo WhatsApp
          </a>
        )}

        <Link
          href={`/pedido/${token}`}
          className={cn(buttonVariants({ variant: "outline" }), "justify-center")}
        >
          Acompanhar meu pedido
        </Link>
        <Link href={`/loja/${slug}`} className="text-sm text-muted-foreground underline">
          Voltar ao cardápio
        </Link>
      </div>
    </div>
  );
}
