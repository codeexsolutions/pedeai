import Link from "next/link";

export default function LojaNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <span className="text-4xl">🏬</span>
      <h1 className="text-lg font-bold">Loja não encontrada</h1>
      <p className="text-sm text-muted-foreground">
        Confira se o link está correto ou fale com o estabelecimento.
      </p>
      <Link href="/" className="text-sm text-primary underline">
        Voltar ao início
      </Link>
    </div>
  );
}
