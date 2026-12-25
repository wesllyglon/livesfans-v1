import { NextRequest, NextResponse } from "next/server";
import { verifyMercadoPagoWebhookSignature } from "@/services/mercadopago/client";
import { processMercadoPagoWebhookEvent } from "@/modules/payments/mercadopago-service";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json();
    const dataId = String(
      rawBody?.data?.id ?? request.nextUrl.searchParams.get("data.id") ?? ""
    );
    const eventType = String(rawBody?.type ?? rawBody?.action ?? "payment");
    const eventId = String(
      rawBody?.id ?? `${eventType}:${dataId}:${rawBody?.date_created ?? ""}`
    );

    if (!dataId) {
      return NextResponse.json(
        { error: "Webhook sem identificador de pagamento." },
        { status: 400 }
      );
    }

    const signatureValid = verifyMercadoPagoWebhookSignature({
      signatureHeader: request.headers.get("x-signature"),
      requestIdHeader: request.headers.get("x-request-id"),
      dataId,
    });

    const result = await processMercadoPagoWebhookEvent({
      eventId,
      eventType,
      dataId,
      payload: rawBody,
      signatureValid,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (
      err instanceof Error &&
      err.message === "INVALID_WEBHOOK_SIGNATURE"
    ) {
      return NextResponse.json(
        { error: "Assinatura de webhook inválida." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Erro ao processar webhook Mercado Pago." },
      { status: 500 }
    );
  }
}
