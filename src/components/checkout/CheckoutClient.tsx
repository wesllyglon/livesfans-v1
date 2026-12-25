"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QrCode, CreditCard, Copy, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertBanner } from "@/components/ui/AlertBanner";

interface CheckoutClientProps {
  liveId: string;
  liveSlug: string;
  liveTitle: string;
  priceCents: number;
  currency: string;
  internationalPriceCents: number | null;
  internationalCurrency: string;
  accessDurationHours: number;
}

export function CheckoutClient({
  liveId,
  liveSlug,
  liveTitle,
  priceCents,
  currency,
  internationalPriceCents,
  internationalCurrency,
  accessDurationHours,
}: CheckoutClientProps) {
  const router = useRouter();
  const [loadingPix, setLoadingPix] = useState(false);
  const [loadingStripe, setLoadingStripe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pixData, setPixData] = useState<{
    paymentId: string;
    qrCode: string | null;
    qrCodeBase64: string | null;
  } | null>(null);
  const [approved, setApproved] = useState(false);

  const brlFormatted = (priceCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  });

  const intlFormatted =
    internationalPriceCents !== null
      ? (internationalPriceCents / 100).toLocaleString("en-US", {
          style: "currency",
          currency: internationalCurrency || "USD",
        })
      : null;

  async function handleGeneratePix() {
    setError(null);
    setLoadingPix(true);
    try {
      const res = await fetch("/api/payments/mercadopago/pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Não foi possível gerar o PIX.");
        return;
      }
      setPixData({
        paymentId: data.paymentId,
        qrCode: data.qrCode,
        qrCodeBase64: data.qrCodeBase64,
      });
    } catch {
      setError("Erro de conexão ao gerar PIX.");
    } finally {
      setLoadingPix(false);
    }
  }

  async function handleStripeCheckout() {
    setError(null);
    setLoadingStripe(true);
    try {
      const res = await fetch("/api/payments/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.checkoutUrl) {
        setError(data?.error ?? "Checkout Stripe indisponível.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Erro ao iniciar pagamento internacional.");
    } finally {
      setLoadingStripe(false);
    }
  }

  // Consulta confirmação oficial no banco enquanto QR Code PIX estiver aberto
  useEffect(() => {
    if (!pixData?.paymentId || approved) return;
    const interval = setInterval(async () => {
      const res = await fetch(
        `/api/payments/status?paymentId=${encodeURIComponent(pixData.paymentId)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.status === "APPROVED") {
          setApproved(true);
          clearInterval(interval);
          setTimeout(() => {
            router.push(`/lives/${encodeURIComponent(liveSlug)}`);
          }, 1500);
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [pixData, approved, liveSlug, router]);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#8B5CF6]">
          Checkout Individual
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          {liveTitle}
        </h1>
        <p className="mt-1 text-sm text-[#777386]">
          Validade do acesso: <strong>{accessDurationHours} horas</strong> após
          confirmação oficial do pagamento.
        </p>
      </Card>

      {error && <AlertBanner variant="error">{error}</AlertBanner>}
      {approved && (
        <AlertBanner variant="success" title="Pagamento confirmado!">
          Seu acesso foi liberado. Redirecionando para a transmissão...
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Mercado Pago PIX */}
        <Card className="flex flex-col justify-between space-y-5 p-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#6D28D9]">
              <QrCode className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold">
                PIX (Brasil — Mercado Pago)
              </h2>
            </div>
            <p className="text-2xl font-bold text-[#171421]">{brlFormatted}</p>
            <p className="text-xs text-[#777386]">
              Liberação automática imediata após confirmação via webhook oficial.
            </p>
          </div>

          {pixData ? (
            <div className="space-y-4">
              {pixData.qrCodeBase64 && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                  alt="QR Code PIX"
                  className="mx-auto h-48 w-48 rounded-xl border border-[#EAE7F1] p-2"
                />
              )}
              {pixData.qrCode && (
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#777386]">
                    PIX Copia e Cola
                  </label>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={pixData.qrCode}
                      className="min-h-10 flex-1 rounded-xl border border-[#EAE7F1] bg-[#F8F7FC] px-3 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        navigator.clipboard.writeText(pixData.qrCode ?? "");
                        setCopied(true);
                      }}
                      leftIcon={
                        copied ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )
                      }
                    >
                      {copied ? "Copiado" : "Copiar"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button
              size="lg"
              isLoading={loadingPix}
              onClick={handleGeneratePix}
              className="w-full"
            >
              Gerar QR Code PIX ({brlFormatted})
            </Button>
          )}
        </Card>

        {/* Stripe Internacional */}
        <Card className="flex flex-col justify-between space-y-5 p-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#6D28D9]">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold">
                Cartão Internacional (Stripe)
              </h2>
            </div>
            <p className="text-2xl font-bold text-[#171421]">
              {intlFormatted ?? brlFormatted}
            </p>
            <p className="text-xs text-[#777386]">
              Checkout seguro hospedado na Stripe. Não armazenamos dados de
              cartão.
            </p>
          </div>

          <Button
            variant="outline"
            size="lg"
            isLoading={loadingStripe}
            onClick={handleStripeCheckout}
            className="w-full"
          >
            Pagar com Cartão ({intlFormatted ?? brlFormatted})
          </Button>
        </Card>
      </div>

      <div className="text-center">
        <Link
          href={`/detalhes?slug=${encodeURIComponent(liveSlug)}`}
          className="text-sm font-medium text-[#777386] hover:text-[#171421]"
        >
          ← Voltar para os detalhes da transmissão
        </Link>
      </div>
    </div>
  );
}
