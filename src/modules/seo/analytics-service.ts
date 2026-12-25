import { PaymentStatus, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export const SEO_FUNNEL_EVENTS = [
  "page_view",
  "sign_up",
  "creator_view",
  "live_view",
  "preview_start",
  "checkout_start",
  "purchase",
  "subscription_start",
] as const;

export type SeoFunnelEventName = (typeof SEO_FUNNEL_EVENTS)[number];

const FORBIDDEN_PII_KEYS = new Set([
  "email",
  "name",
  "cpf",
  "phone",
  "ip",
  "ipaddress",
  "token",
  "password",
  "card",
  "pix",
  "userid",
]);

/**
 * Remove qualquer campo PII ou dado financeiro antes de enviar eventos para GA4/analytics.
 */
export function sanitizeAnalyticsParams(
  raw: Record<string, unknown>
): Record<string, string | number | boolean> {
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (FORBIDDEN_PII_KEYS.has(key.toLowerCase())) continue;
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      safe[key] = value;
    }
  }
  return safe;
}

export async function getPlatformConversionSummary() {
  const [
    totalUsers,
    totalPreviews,
    activeSubscriptions,
    approvedPaymentsAgg,
    topLives,
  ] = await Promise.all([
    prisma.user.count().catch(() => 0),
    prisma.livePreview.count().catch(() => 0),
    prisma.liveSubscription
      .count({ where: { status: SubscriptionStatus.ACTIVE } })
      .catch(() => 0),
    prisma.payment
      .aggregate({
        where: { status: PaymentStatus.APPROVED },
        _sum: { amountCents: true },
        _count: { id: true },
      })
      .catch(() => ({ _sum: { amountCents: 0 }, _count: { id: 0 } })),
    prisma.live
      .findMany({
        where: { status: "PUBLISHED" },
        orderBy: { subscriptionCount: "desc" },
        take: 10,
        select: {
          id: true,
          slug: true,
          title: true,
          viewCount: true,
          subscriptionCount: true,
        },
      })
      .catch(() => []),
  ]);

  return {
    totalUsers,
    totalPreviews,
    activeSubscriptions,
    approvedPaymentsCount: approvedPaymentsAgg._count.id,
    approvedRevenueCents: approvedPaymentsAgg._sum.amountCents ?? 0,
    topLives,
  };
}
