import {
  PaymentMethod,
  PaymentProvider,
  PaymentStatus,
  Prisma,
  SubscriptionStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { createStripeCheckoutSession } from "@/services/stripe/client";
import {
  activateSubscriptionAfterPayment,
  calculateSubscriptionExpiry,
} from "@/modules/subscriptions/service";

export async function initiateStripeCheckout(params: {
  userId: string;
  userEmail: string;
  liveId: string;
  appUrl: string;
}) {
  const live = await prisma.live.findUnique({
    where: { id: params.liveId, status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      title: true,
      priceCents: true,
      currency: true,
      internationalPriceCents: true,
      internationalCurrency: true,
      isRecurring: true,
    },
  });

  if (!live) {
    throw new Error("LIVE_NOT_FOUND");
  }

  const amountCents = live.internationalPriceCents ?? live.priceCents;
  const currency = live.internationalPriceCents
    ? live.internationalCurrency
    : live.currency;

  const payment = await prisma.payment.create({
    data: {
      userId: params.userId,
      liveId: live.id,
      provider: PaymentProvider.STRIPE,
      method: PaymentMethod.CHECKOUT,
      amountCents,
      currency,
      status: PaymentStatus.PENDING,
    },
  });

  try {
    const session = await createStripeCheckoutSession({
      amountCents,
      currency,
      productName: `LivesFans — ${live.title}`,
      customerEmail: params.userEmail,
      mode: live.isRecurring ? "subscription" : "payment",
      successUrl: `${params.appUrl}/lives/${encodeURIComponent(
        live.slug
      )}?checkout=success`,
      cancelUrl: `${params.appUrl}/checkout?live=${encodeURIComponent(
        live.slug
      )}&cancelled=1`,
      metadata: {
        paymentId: payment.id,
        userId: params.userId,
        liveId: live.id,
      },
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        externalPreferenceId: session.id,
        ...(session.payment_intent
          ? { externalPaymentId: String(session.payment_intent) }
          : {}),
      },
    });

    return {
      paymentId: payment.id,
      sessionId: session.id,
      checkoutUrl: session.url,
    };
  } catch (err) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.CANCELLED },
    });
    throw err;
  }
}

export interface StripeWebhookEventPayload {
  id: string;
  type: string;
  data: {
    object: {
      id?: string;
      payment_intent?: string;
      subscription?: string;
      billing_reason?: string;
      metadata?: Record<string, string>;
    };
  };
}

export async function processStripeWebhookEvent(params: {
  event: StripeWebhookEventPayload;
  signatureValid: boolean;
}) {
  const { event, signatureValid } = params;

  try {
    await prisma.paymentWebhook.create({
      data: {
        provider: PaymentProvider.STRIPE,
        eventId: event.id,
        eventType: event.type,
        payloadJson: event as unknown as Prisma.InputJsonValue,
        signatureValid,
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

  if (!signatureValid) {
    await prisma.paymentWebhook.update({
      where: {
        provider_eventId: {
          provider: PaymentProvider.STRIPE,
          eventId: event.id,
        },
      },
      data: { errorMessage: "INVALID_SIGNATURE" },
    });
    throw new Error("INVALID_WEBHOOK_SIGNATURE");
  }

  const obj = event.data.object;

  if (event.type === "checkout.session.completed") {
    const paymentId = obj.metadata?.paymentId;
    if (paymentId) {
      const paymentRecord = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          live: {
            select: { accessDurationHours: true, isRecurring: true },
          },
        },
      });

      if (paymentRecord) {
        await prisma.payment.update({
          where: { id: paymentRecord.id },
          data: {
            status: PaymentStatus.APPROVED,
            externalPaymentId: obj.payment_intent ?? obj.id ?? null,
            paidAt: new Date(),
          },
        });

        await activateSubscriptionAfterPayment({
          paymentId: paymentRecord.id,
          userId: paymentRecord.userId,
          liveId: paymentRecord.liveId,
          accessDurationHours: paymentRecord.live.accessDurationHours,
          isRecurring: paymentRecord.live.isRecurring,
          externalSubscriptionId: obj.subscription ?? null,
        });
      }
    }
  } else if (
    (event.type === "invoice.paid" ||
      event.type === "invoice.payment_succeeded") &&
    obj.subscription &&
    obj.billing_reason !== "subscription_create"
  ) {
    const sub = await prisma.liveSubscription.findFirst({
      where: { externalSubscriptionId: obj.subscription },
      select: {
        id: true,
        expiresAt: true,
        live: { select: { accessDurationHours: true } },
      },
    });
    if (sub) {
      const now = new Date();
      const baseDate =
        sub.expiresAt && sub.expiresAt > now ? sub.expiresAt : now;
      await prisma.liveSubscription.update({
        where: { id: sub.id },
        data: {
          status: SubscriptionStatus.ACTIVE,
          expiresAt: calculateSubscriptionExpiry(
            sub.live.accessDurationHours,
            baseDate
          ),
        },
      });
    }
  } else if (event.type === "customer.subscription.deleted" && obj.id) {
    await prisma.liveSubscription.updateMany({
      where: { externalSubscriptionId: obj.id },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });
  } else if (event.type === "invoice.payment_failed" && obj.subscription) {
    const sub = await prisma.liveSubscription.findFirst({
      where: { externalSubscriptionId: obj.subscription },
      select: { userId: true, live: { select: { title: true, slug: true } } },
    });
    if (sub) {
      await prisma.notification.create({
        data: {
          userId: sub.userId,
          title: "Falha na renovação do pagamento",
          message: `Não foi possível renovar sua assinatura da live "${sub.live.title}". Atualize seu método de pagamento.`,
          type: "PAYMENT_FAILED",
          linkUrl: `/checkout?live=${sub.live.slug}`,
        },
      });
    }
  } else if (event.type === "charge.refunded" && obj.payment_intent) {
    const payment = await prisma.payment.findFirst({
      where: { externalPaymentId: obj.payment_intent },
      select: { id: true },
    });
    if (payment) {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.REFUNDED, refundedAt: new Date() },
        }),
        prisma.liveSubscription.updateMany({
          where: { paymentId: payment.id },
          data: { status: SubscriptionStatus.REFUNDED },
        }),
      ]);
    }
  }

  await prisma.paymentWebhook.update({
    where: {
      provider_eventId: {
        provider: PaymentProvider.STRIPE,
        eventId: event.id,
      },
    },
    data: {
      processed: true,
      processedAt: new Date(),
    },
  });

  return { duplicate: false, processed: true, type: event.type };
}
