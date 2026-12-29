import Link from "next/link";

export default function PedidoNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <span className="text-4xl">🔍</span>
      <h1 className="text-lg font-bold">Pedido não encontrado</h1>
      <p className="text-sm text-muted-foreground">
        O link de acompanhamento pode estar incorreto ou expirado.
      </p>
      <Link href="/" className="text-sm text-primary underline">
        Voltar ao início
      </Link>
    </div>
  );
}
