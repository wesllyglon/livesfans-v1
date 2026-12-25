import { Prisma, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export function calculateSubscriptionExpiry(
  accessDurationHours: number,
  startsAt: Date = new Date()
): Date {
  return new Date(startsAt.getTime() + accessDurationHours * 60 * 60 * 1000);
}

export function isSubscriptionCurrentlyActive(
  status: SubscriptionStatus,
  expiresAt: Date | null,
  now: Date = new Date()
): boolean {
  if (status !== SubscriptionStatus.ACTIVE) return false;
  if (!expiresAt) return true;
  return expiresAt.getTime() > now.getTime();
}

/**
 * Ativa uma assinatura individual somente após confirmação financeira oficial.
 */
export async function activateSubscriptionAfterPayment(params: {
  paymentId: string;
  userId: string;
  liveId: string;
  accessDurationHours: number;
  isRecurring?: boolean;
  externalSubscriptionId?: string | null;
}) {
  const now = new Date();
  const expiresAt = calculateSubscriptionExpiry(params.accessDurationHours, now);

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const existing = await tx.liveSubscription.findUnique({
      where: { paymentId: params.paymentId },
    });

    if (existing && existing.status === SubscriptionStatus.ACTIVE) {
      return existing;
    }

    const subscription = await tx.liveSubscription.upsert({
      where: { paymentId: params.paymentId },
      update: {
        status: SubscriptionStatus.ACTIVE,
        startsAt: now,
        expiresAt,
        isRecurring: params.isRecurring ?? false,
        externalSubscriptionId: params.externalSubscriptionId ?? null,
      },
      create: {
        userId: params.userId,
        liveId: params.liveId,
        paymentId: params.paymentId,
        status: SubscriptionStatus.ACTIVE,
        startsAt: now,
        expiresAt,
        isRecurring: params.isRecurring ?? false,
        externalSubscriptionId: params.externalSubscriptionId ?? null,
      },
    });

    const live = await tx.live.update({
      where: { id: params.liveId },
      data: { subscriptionCount: { increment: 1 } },
      select: { title: true, slug: true },
    });

    await tx.notification.create({
      data: {
        userId: params.userId,
        title: "Assinatura liberada!",
        message: `Seu acesso à live "${live.title}" foi confirmado e já está disponível.`,
        type: "SUBSCRIPTION_ACTIVATED",
        linkUrl: `/lives/${live.slug}`,
      },
    });

    return subscription;
  });
}

export async function expireOutdatedSubscriptions(userId?: string) {
  const now = new Date();
  return prisma.liveSubscription.updateMany({
    where: {
      ...(userId ? { userId } : {}),
      status: SubscriptionStatus.ACTIVE,
      expiresAt: { lte: now },
    },
    data: { status: SubscriptionStatus.EXPIRED },
  });
}

export async function cancelUserSubscription(
  userId: string,
  subscriptionId: string
) {
  const sub = await prisma.liveSubscription.findFirst({
    where: { id: subscriptionId, userId },
  });

  if (!sub) {
    throw new Error("SUBSCRIPTION_NOT_FOUND");
  }

  return prisma.liveSubscription.update({
    where: { id: sub.id },
    data: {
      status: SubscriptionStatus.CANCELLED,
      cancelledAt: new Date(),
    },
  });
}

export async function getUserLibrary(userId: string) {
  await expireOutdatedSubscriptions(userId).catch(() => null);
  const now = new Date();

  const [subscriptions, previews, payments, accessLogs] = await Promise.all([
    prisma.liveSubscription.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        live: {
          select: {
            id: true,
            slug: true,
            title: true,
            coverImageUrl: true,
            priceCents: true,
            currency: true,
            category: { select: { name: true } },
          },
        },
      },
    }),
    prisma.livePreview.findMany({
      where: { userId },
      orderBy: { startedAt: "desc" },
      include: {
        live: {
          select: {
            id: true,
            slug: true,
            title: true,
            coverImageUrl: true,
            priceCents: true,
            currency: true,
          },
        },
      },
    }),
    prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        live: { select: { title: true, slug: true } },
      },
    }),
    prisma.liveAccessLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        live: { select: { title: true, slug: true } },
      },
    }),
  ]);

  const active = subscriptions.filter((s) =>
    isSubscriptionCurrentlyActive(s.status, s.expiresAt, now)
  );
  const expired = subscriptions.filter(
    (s) => !isSubscriptionCurrentlyActive(s.status, s.expiresAt, now)
  );

  return {
    activeSubscriptions: active,
    expiredSubscriptions: expired,
    previews,
    payments,
    accessLogs,
  };
}
