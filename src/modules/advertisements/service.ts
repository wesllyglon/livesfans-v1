import { prisma } from "@/lib/database/prisma";
import type {
  CreateAdvertisementInput,
  UpdateAdvertisementInput,
} from "./schemas";

export async function getActiveAdsByPosition(position: string) {
  const now = new Date();
  return prisma.advertisement.findMany({
    where: {
      isActive: true,
      position,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      title: true,
      type: true,
      mediaUrl: true,
      mediaType: true,
      targetUrl: true,
      position: true,
    },
  });
}

export async function trackAdEvent(params: {
  advertisementId: string;
  event: "impression" | "click";
  userId?: string | null;
  ipAddress?: string | null;
}) {
  if (params.event === "impression") {
    await prisma.$transaction([
      prisma.advertisementImpression.create({
        data: {
          advertisementId: params.advertisementId,
          userId: params.userId ?? null,
          ipAddress: params.ipAddress ?? null,
        },
      }),
      prisma.advertisement.update({
        where: { id: params.advertisementId },
        data: { impressionsCount: { increment: 1 } },
      }),
    ]);
  } else {
    await prisma.$transaction([
      prisma.advertisementClick.create({
        data: {
          advertisementId: params.advertisementId,
          userId: params.userId ?? null,
          ipAddress: params.ipAddress ?? null,
        },
      }),
      prisma.advertisement.update({
        where: { id: params.advertisementId },
        data: { clicksCount: { increment: 1 } },
      }),
    ]);
  }
}

export async function createAdminAdvertisement(
  input: CreateAdvertisementInput,
  adminId: string
) {
  return prisma.$transaction(async (tx) => {
    const ad = await tx.advertisement.create({
      data: {
        title: input.title,
        type: input.type,
        mediaUrl: input.mediaUrl,
        mediaType: input.mediaType,
        targetUrl: input.targetUrl,
        position: input.position,
        startsAt: input.startsAt ?? null,
        endsAt: input.endsAt ?? null,
        devicesJson: input.devices,
        isActive: input.isActive,
      },
    });

    await tx.adminAuditLog.create({
      data: {
        adminId,
        action: "ADVERTISEMENT_CREATED",
        targetType: "Advertisement",
        targetId: ad.id,
        detailsJson: { title: ad.title, position: ad.position },
      },
    });

    return ad;
  });
}

export async function updateAdminAdvertisement(
  id: string,
  input: UpdateAdvertisementInput,
  adminId: string
) {
  const ad = await prisma.advertisement.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.type !== undefined && { type: input.type }),
      ...(input.mediaUrl !== undefined && { mediaUrl: input.mediaUrl }),
      ...(input.mediaType !== undefined && { mediaType: input.mediaType }),
      ...(input.targetUrl !== undefined && { targetUrl: input.targetUrl }),
      ...(input.position !== undefined && { position: input.position }),
      ...(input.startsAt !== undefined && { startsAt: input.startsAt }),
      ...(input.endsAt !== undefined && { endsAt: input.endsAt }),
      ...(input.devices !== undefined && { devicesJson: input.devices }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId,
      action: "ADVERTISEMENT_UPDATED",
      targetType: "Advertisement",
      targetId: ad.id,
      detailsJson: { isActive: ad.isActive },
    },
  });

  return ad;
}
