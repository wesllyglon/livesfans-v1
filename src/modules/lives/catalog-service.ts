import { Prisma, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { CatalogQueryInput, CatalogSort } from "./catalog-schemas";

export interface CatalogLiveItem {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string;
  priceCents: number;
  currency: string;
  accessDurationHours: number;
  isFeatured: boolean;
  isNew: boolean;
  previewEnabled: boolean;
  subscriptionCount: number;
  publishedAt: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  userState: {
    hasActiveSubscription: boolean;
    hasUsedPreview: boolean;
  };
}

export interface CatalogPageResult {
  items: CatalogLiveItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

function buildOrderBy(
  sort: CatalogSort
): Prisma.LiveOrderByWithRelationInput[] {
  switch (sort) {
    case "popular":
      return [{ subscriptionCount: "desc" }, { id: "desc" }];
    case "price_asc":
      return [{ priceCents: "asc" }, { id: "desc" }];
    case "price_desc":
      return [{ priceCents: "desc" }, { id: "desc" }];
    case "recent":
    default:
      return [{ publishedAt: "desc" }, { id: "desc" }];
  }
}

export async function queryCatalogLives(
  input: CatalogQueryInput,
  userId?: string | null
): Promise<CatalogPageResult> {
  const where: Prisma.LiveWhereInput = {
    status: "PUBLISHED",
  };

  if (input.featured) {
    where.isFeatured = true;
  }

  if (input.category) {
    where.category = { slug: input.category, isActive: true };
  }

  if (input.q && input.q.length > 0) {
    where.OR = [
      { title: { contains: input.q } },
      { description: { contains: input.q } },
      { category: { name: { contains: input.q } } },
    ];
  }

  const take = input.limit + 1;

  const rows = await prisma.live.findMany({
    where,
    orderBy: buildOrderBy(input.sort),
    take,
    ...(input.cursor
      ? {
          cursor: { id: input.cursor },
          skip: 1,
        }
      : {}),
    select: {
      id: true,
      slug: true,
      title: true,
      coverImageUrl: true,
      priceCents: true,
      currency: true,
      accessDurationHours: true,
      isFeatured: true,
      isNew: true,
      previewEnabled: true,
      subscriptionCount: true,
      publishedAt: true,
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  });

  const hasMore = rows.length > input.limit;
  const pageRows = hasMore ? rows.slice(0, input.limit) : rows;
  const nextCursor = hasMore
    ? (pageRows[pageRows.length - 1]?.id ?? null)
    : null;

  let subscribedLiveIds = new Set<string>();
  let previewedLiveIds = new Set<string>();

  if (userId && pageRows.length > 0) {
    const liveIds = pageRows.map((r) => r.id);
    const now = new Date();

    const [subs, previews] = await Promise.all([
      prisma.liveSubscription.findMany({
        where: {
          userId,
          liveId: { in: liveIds },
          status: SubscriptionStatus.ACTIVE,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        select: { liveId: true },
      }),
      prisma.livePreview.findMany({
        where: {
          userId,
          liveId: { in: liveIds },
        },
        select: { liveId: true },
      }),
    ]);

    subscribedLiveIds = new Set(subs.map((s) => s.liveId));
    previewedLiveIds = new Set(previews.map((p) => p.liveId));
  }

  const items: CatalogLiveItem[] = pageRows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    coverImageUrl: row.coverImageUrl,
    priceCents: row.priceCents,
    currency: row.currency,
    accessDurationHours: row.accessDurationHours,
    isFeatured: row.isFeatured,
    isNew: row.isNew,
    previewEnabled: row.previewEnabled,
    subscriptionCount: row.subscriptionCount,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    category: row.category,
    userState: {
      hasActiveSubscription: subscribedLiveIds.has(row.id),
      hasUsedPreview: previewedLiveIds.has(row.id),
    },
  }));

  return {
    items,
    nextCursor,
    hasMore,
  };
}
