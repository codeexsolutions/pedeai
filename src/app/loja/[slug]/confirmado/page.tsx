import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/orders";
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
    supabase.from("establishments").select("name, phone").eq("slug", slug).single(),
    supabase.rpc("get_order_by_tracking_token", { token }),
  ]);

  const order = orderRows?.[0];
  if (!establishment || !order) notFound();

  const whatsappMessage = encodeURIComponent(
    `Olá, ${establishment.name}! Acabei de fazer um pedido pelo site.\nCliente: ${order.customer_name}\nTotal: R$ ${Number(order.total_amount).toFixed(2)}`,
  );
  const whatsappLink = establishment.phone
    ? `https://wa.me/${establishment.phone}?text=${whatsappMessage}`
    : null;

  return (
    <div className="flex flex-col gap-4 text-center">
      <h1 className="text-lg font-semibold">Pedido enviado!</h1>
      <p className="text-sm text-muted-foreground">
        Status atual: {STATUS_LABELS[order.status as OrderStatus]}
      </p>
      <p className="text-sm">Total: R$ {Number(order.total_amount).toFixed(2)}</p>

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

      <Link href={`/pedido/${token}`} className="text-sm underline">
        Acompanhar meu pedido
      </Link>
      <Link href={`/loja/${slug}`} className="text-sm underline text-muted-foreground">
        Voltar ao cardápio
      </Link>
    </div>
  );
}
