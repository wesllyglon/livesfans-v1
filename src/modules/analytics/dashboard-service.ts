import { PaymentStatus, SubscriptionStatus, UserStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export async function getAdminDashboardMetrics() {
  const now = new Date();
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));

  const [
    totalUsers,
    activeUsers,
    newUsersToday,
    totalLives,
    publishedLives,
    activeSubscriptions,
    approvedPaymentsCount,
    pendingPaymentsCount,
    refundedPaymentsCount,
    totalPreviews,
    activeAds,
    openSecurityEvents,
    dailyRevenue,
    monthlyRevenue,
    yearlyRevenue,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
    prisma.user.count({ where: { createdAt: { gte: startOfDay } } }),
    prisma.live.count(),
    prisma.live.count({ where: { status: "PUBLISHED" } }),
    prisma.liveSubscription.count({ where: { status: SubscriptionStatus.ACTIVE } }),
    prisma.payment.count({ where: { status: PaymentStatus.APPROVED } }),
    prisma.payment.count({ where: { status: PaymentStatus.PENDING } }),
    prisma.payment.count({ where: { status: PaymentStatus.REFUNDED } }),
    prisma.livePreview.count(),
    prisma.advertisement.count({ where: { isActive: true } }),
    prisma.securityEvent.count({ where: { resolved: false } }),
    prisma.payment.aggregate({
      where: { status: PaymentStatus.APPROVED, paidAt: { gte: startOfDay } },
      _sum: { amountCents: true },
    }),
    prisma.payment.aggregate({
      where: { status: PaymentStatus.APPROVED, paidAt: { gte: startOfMonth } },
      _sum: { amountCents: true },
    }),
    prisma.payment.aggregate({
      where: { status: PaymentStatus.APPROVED, paidAt: { gte: startOfYear } },
      _sum: { amountCents: true },
    }),
  ]);

  const conversionRate =
    totalPreviews > 0
      ? Number(((approvedPaymentsCount / totalPreviews) * 100).toFixed(2))
      : 0;

  return {
    users: { total: totalUsers, active: activeUsers, newToday: newUsersToday },
    lives: { total: totalLives, published: publishedLives },
    subscriptions: { active: activeSubscriptions },
    payments: {
      approved: approvedPaymentsCount,
      pending: pendingPaymentsCount,
      refunded: refundedPaymentsCount,
      dailyRevenueCents: dailyRevenue._sum.amountCents ?? 0,
      monthlyRevenueCents: monthlyRevenue._sum.amountCents ?? 0,
      yearlyRevenueCents: yearlyRevenue._sum.amountCents ?? 0,
    },
    previews: { total: totalPreviews, conversionRate },
    advertisements: { active: activeAds },
    security: { openEvents: openSecurityEvents },
  };
}
