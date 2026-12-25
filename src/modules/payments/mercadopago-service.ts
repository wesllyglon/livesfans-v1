import crypto from "node:crypto";
import {
  PaymentMethod,
  PaymentProvider,
  PaymentStatus,
  Prisma,
  SubscriptionStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  createMercadoPagoPixPayment,
  fetchMercadoPagoPayment,
} from "@/services/mercadopago/client";
import { activateSubscriptionAfterPayment } from "@/modules/subscriptions/service";

export async function initiatePixCheckout(params: {
  userId: string;
  userEmail: string;
  liveId: string;
}) {
  const live = await prisma.live.findUnique({
    where: { id: params.liveId, status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      priceCents: true,
      currency: true,
      accessDurationHours: true,
      isRecurring: true,
    },
  });

  if (!live) {
    throw new Error("LIVE_NOT_FOUND");
  }

  const payment = await prisma.payment.create({
    data: {
      userId: params.userId,
      liveId: live.id,
      provider: PaymentProvider.MERCADOPAGO,
      method: PaymentMethod.PIX,
      amountCents: live.priceCents,
      currency: "BRL",
      status: PaymentStatus.PENDING,
    },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const notificationUrl =
    appUrl && appUrl.startsWith("https://")
      ? `${appUrl}/api/webhooks/mercadopago`
      : undefined;

  try {
    const mpRes = await createMercadoPagoPixPayment({
      amountBrl: Number((live.priceCents / 100).toFixed(2)),
      description: `LivesFans — ${live.title}`,
      payerEmail: params.userEmail,
      externalReference: payment.id,
      idempotencyKey: crypto.randomUUID(),
      notificationUrl,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        externalPaymentId: String(mpRes.id),
        metadataJson: {
          statusDetail: mpRes.status_detail ?? null,
        },
      },
    });

    const txData = mpRes.point_of_interaction?.transaction_data;
    return {
      paymentId: payment.id,
      externalPaymentId: String(mpRes.id),
      status: mpRes.status,
      qrCode: txData?.qr_code ?? null,
      qrCodeBase64: txData?.qr_code_base64 ?? null,
      ticketUrl: txData?.ticket_url ?? null,
      amountCents: live.priceCents,
    };
  } catch (err) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.CANCELLED },
    });
    throw err;
  }
}

export async function processMercadoPagoWebhookEvent(params: {
  eventId: string;
  eventType: string;
  dataId: string;
  payload: Prisma.InputJsonValue;
  signatureValid: boolean;
}) {
  // Registra webhook com constraint UNIQUE (provider, eventId) para idempotência
  try {
    await prisma.paymentWebhook.create({
      data: {
        provider: PaymentProvider.MERCADOPAGO,
        eventId: params.eventId,
        eventType: params.eventType,
        payloadJson: params.payload,
        signatureValid: params.signatureValid,
        processed: false,
      },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return { duplicate: true, processed: false };
    }
    throw err;
  }

  if (!params.signatureValid) {
    await prisma.paymentWebhook.update({
      where: {
        provider_eventId: {
          provider: PaymentProvider.MERCADOPAGO,
          eventId: params.eventId,
        },
      },
      data: { errorMessage: "INVALID_SIGNATURE" },
    });
    throw new Error("INVALID_WEBHOOK_SIGNATURE");
  }

  // Consulta oficial da transação no Mercado Pago antes de qualquer liberação
  const mpPayment = await fetchMercadoPagoPayment(params.dataId);
  const paymentRecord = await prisma.payment.findFirst({
    where: {
      OR: [
        { externalPaymentId: String(mpPayment.id) },
        ...(mpPayment.external_reference
          ? [{ id: mpPayment.external_reference }]
          : []),
      ],
    },
    include: {
      live: {
        select: { accessDurationHours: true, isRecurring: true },
      },
    },
  });

  if (!paymentRecord) {
    await prisma.paymentWebhook.update({
      where: {
        provider_eventId: {
          provider: PaymentProvider.MERCADOPAGO,
          eventId: params.eventId,
        },
      },
      data: { processed: true, processedAt: new Date(), errorMessage: "PAYMENT_NOT_FOUND" },
    });
    return { duplicate: false, processed: false };
  }

  if (mpPayment.status === "approved") {
    await prisma.payment.update({
      where: { id: paymentRecord.id },
      data: {
        status: PaymentStatus.APPROVED,
        externalPaymentId: String(mpPayment.id),
        paidAt: new Date(),
      },
    });

    await activateSubscriptionAfterPayment({
      paymentId: paymentRecord.id,
      userId: paymentRecord.userId,
      liveId: paymentRecord.liveId,
      accessDurationHours: paymentRecord.live.accessDurationHours,
      isRecurring: paymentRecord.live.isRecurring,
    });
  } else if (
    mpPayment.status === "rejected" ||
    mpPayment.status === "cancelled"
  ) {
    await prisma.payment.update({
      where: { id: paymentRecord.id },
      data: {
        status:
          mpPayment.status === "rejected"
            ? PaymentStatus.REJECTED
            : PaymentStatus.CANCELLED,
      },
    });
  } else if (
    mpPayment.status === "refunded" ||
    mpPayment.status === "charged_back"
  ) {
    const nextStatus =
      mpPayment.status === "charged_back"
        ? PaymentStatus.CHARGEBACK
        : PaymentStatus.REFUNDED;

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: paymentRecord.id },
        data: {
          status: nextStatus,
          refundedAt: new Date(),
        },
      }),
      prisma.liveSubscription.updateMany({
        where: { paymentId: paymentRecord.id },
        data: { status: SubscriptionStatus.REFUNDED },
      }),
    ]);
  }

  await prisma.paymentWebhook.update({
    where: {
      provider_eventId: {
        provider: PaymentProvider.MERCADOPAGO,
        eventId: params.eventId,
      },
    },
    data: {
      processed: true,
      processedAt: new Date(),
    },
  });

  return { duplicate: false, processed: true, status: mpPayment.status };
}
