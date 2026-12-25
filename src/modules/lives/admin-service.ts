import { LiveStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type {
  AdminLiveCreateInput,
  AdminLiveUpdateInput,
} from "./admin-schemas";

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

async function generateUniqueSlug(base: string): Promise<string> {
  const clean = slugify(base) || "live";
  const existing = await prisma.live.findUnique({
    where: { slug: clean },
    select: { id: true },
  });
  if (!existing) return clean;
  return `${clean}-${Date.now().toString(36)}`;
}

export async function createAdminLive(
  input: AdminLiveCreateInput,
  adminId: string,
  ipAddress?: string | null
) {
  const slug = input.slug
    ? await generateUniqueSlug(input.slug)
    : await generateUniqueSlug(input.title);

  const publishedAt =
    input.status === LiveStatus.PUBLISHED ? new Date() : null;

  return prisma.$transaction(async (tx) => {
    const live = await tx.live.create({
      data: {
        title: input.title,
        slug,
        description: input.description,
        coverImageUrl: input.coverImageUrl,
        categoryId: input.categoryId,
        priceCents: input.priceCents,
        currency: input.currency,
        internationalPriceCents: input.internationalPriceCents ?? null,
        internationalCurrency: input.internationalCurrency,
        accessDurationHours: input.accessDurationHours,
        isRecurring: input.isRecurring,
        streamUrl: input.streamUrl,
        playerType: input.playerType,
        embedType: input.embedType ?? null,
        status: input.status,
        isFeatured: input.isFeatured,
        isNew: input.isNew,
        previewEnabled: input.previewEnabled,
        previewDurationSeconds: input.previewDurationSeconds,
        scheduledAt: input.scheduledAt ?? null,
        publishedAt,
        chatRoom: {
          create: { isEnabled: true },
        },
      },
      include: {
        category: true,
      },
    });

    if (input.tags.length > 0) {
      for (const rawTag of input.tags) {
        const tagSlug = slugify(rawTag);
        if (!tagSlug) continue;
        const tag = await tx.liveTag.upsert({
          where: { slug: tagSlug },
          update: { name: rawTag },
          create: { name: rawTag, slug: tagSlug },
        });
        await tx.liveTagLink.create({
          data: { liveId: live.id, tagId: tag.id },
        });
      }
    }

    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: "LIVE_CREATED",
        targetType: "Live",
        targetId: live.id,
        detailsJson: { title: live.title, status: live.status },
        ipAddress: ipAddress ?? null,
      },
    });

    return live;
  });
}

export async function updateAdminLive(
  liveId: string,
  input: AdminLiveUpdateInput,
  adminId: string,
  ipAddress?: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.live.findUnique({ where: { id: liveId } });
    if (!existing) {
      throw new Error("LIVE_NOT_FOUND");
    }

    const publishedAt =
      input.status === LiveStatus.PUBLISHED && !existing.publishedAt
        ? new Date()
        : existing.publishedAt;

    const updated = await tx.live.update({
      where: { id: liveId },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.coverImageUrl !== undefined && {
          coverImageUrl: input.coverImageUrl,
        }),
        ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
        ...(input.priceCents !== undefined && { priceCents: input.priceCents }),
        ...(input.currency !== undefined && { currency: input.currency }),
        ...(input.internationalPriceCents !== undefined && {
          internationalPriceCents: input.internationalPriceCents,
        }),
        ...(input.internationalCurrency !== undefined && {
          internationalCurrency: input.internationalCurrency,
        }),
        ...(input.accessDurationHours !== undefined && {
          accessDurationHours: input.accessDurationHours,
        }),
        ...(input.isRecurring !== undefined && { isRecurring: input.isRecurring }),
        ...(input.streamUrl !== undefined && { streamUrl: input.streamUrl }),
        ...(input.playerType !== undefined && { playerType: input.playerType }),
        ...(input.embedType !== undefined && { embedType: input.embedType }),
        ...(input.status !== undefined && { status: input.status }),
        ...(input.isFeatured !== undefined && { isFeatured: input.isFeatured }),
        ...(input.isNew !== undefined && { isNew: input.isNew }),
        ...(input.previewEnabled !== undefined && {
          previewEnabled: input.previewEnabled,
        }),
        ...(input.previewDurationSeconds !== undefined && {
          previewDurationSeconds: input.previewDurationSeconds,
        }),
        ...(input.scheduledAt !== undefined && { scheduledAt: input.scheduledAt }),
        publishedAt,
      },
      include: { category: true },
    });

    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: "LIVE_UPDATED",
        targetType: "Live",
        targetId: liveId,
        detailsJson: { status: updated.status },
        ipAddress: ipAddress ?? null,
      },
    });

    return updated;
  });
}

export async function duplicateAdminLive(
  liveId: string,
  adminId: string,
  ipAddress?: string | null
) {
  const source = await prisma.live.findUnique({
    where: { id: liveId },
    include: { tags: true },
  });

  if (!source) {
    throw new Error("LIVE_NOT_FOUND");
  }

  const newSlug = await generateUniqueSlug(`${source.slug}-copia`);

  return prisma.$transaction(async (tx) => {
    const copy = await tx.live.create({
      data: {
        title: `${source.title} (Cópia)`,
        slug: newSlug,
        description: source.description,
        coverImageUrl: source.coverImageUrl,
        categoryId: source.categoryId,
        priceCents: source.priceCents,
        currency: source.currency,
        internationalPriceCents: source.internationalPriceCents,
        internationalCurrency: source.internationalCurrency,
        accessDurationHours: source.accessDurationHours,
        isRecurring: source.isRecurring,
        streamUrl: source.streamUrl,
        playerType: source.playerType,
        embedType: source.embedType,
        status: LiveStatus.DRAFT,
        isFeatured: false,
        isNew: true,
        previewEnabled: source.previewEnabled,
        previewDurationSeconds: source.previewDurationSeconds,
        chatRoom: {
          create: { isEnabled: true },
        },
      },
      include: { category: true },
    });

    if (source.tags.length > 0) {
      await tx.liveTagLink.createMany({
        data: source.tags.map((t) => ({ liveId: copy.id, tagId: t.tagId })),
      });
    }

    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: "LIVE_DUPLICATED",
        targetType: "Live",
        targetId: copy.id,
        detailsJson: { sourceLiveId: liveId },
        ipAddress: ipAddress ?? null,
      },
    });

    return copy;
  });
}

export async function deleteAdminLive(
  liveId: string,
  adminId: string,
  ipAddress?: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.live.findUnique({
      where: { id: liveId },
      select: { id: true, title: true },
    });
    if (!existing) {
      throw new Error("LIVE_NOT_FOUND");
    }

    await tx.live.delete({ where: { id: liveId } });

    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: "LIVE_DELETED",
        targetType: "Live",
        targetId: liveId,
        detailsJson: { title: existing.title },
        ipAddress: ipAddress ?? null,
      },
    });

    return { deleted: true };
  });
}
