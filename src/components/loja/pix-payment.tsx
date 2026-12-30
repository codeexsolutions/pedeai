"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function PixPayment({ payload }: { payload: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(payload, { margin: 1, width: 240 }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [payload]);

  async function handleCopy() {
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card className="border-border bg-card">
      <CardContent className="flex flex-col items-center gap-3 text-center">
        <h2 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
          Pague com Pix
        </h2>
        {qrDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt="QR Code Pix" className="size-48 rounded-md" />
        ) : (
          <div className="flex size-48 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
            Gerando QR code...
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Escaneie com o app do seu banco ou copie o código abaixo
        </p>
        <Button type="button" variant="outline" className="w-full" onClick={handleCopy}>
          {copied ? "Copiado!" : "Copiar código Pix"}
        </Button>
      </CardContent>
    </Card>
  );
}
