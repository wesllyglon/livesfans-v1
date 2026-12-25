import { NextRequest, NextResponse } from "next/server";
import { verifyStripeWebhookSignature } from "@/services/stripe/client";
import {
  processStripeWebhookEvent,
  type StripeWebhookEventPayload,
} from "@/modules/payments/stripe-service";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signatureHeader = request.headers.get("stripe-signature");
    const event = JSON.parse(rawBody) as StripeWebhookEventPayload;

    if (!event?.id || !event?.type) {
      return NextResponse.json(
        { error: "Evento Stripe inválido." },
        { status: 400 }
      );
    }

    const signatureValid = verifyStripeWebhookSignature({
      rawBody,
      signatureHeader,
    });

    const result = await processStripeWebhookEvent({
      event,
      signatureValid,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (
      err instanceof Error &&
      err.message === "INVALID_WEBHOOK_SIGNATURE"
    ) {
      return NextResponse.json(
        { error: "Assinatura Stripe inválida." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Erro ao processar webhook Stripe." },
      { status: 500 }
    );
  }
}
