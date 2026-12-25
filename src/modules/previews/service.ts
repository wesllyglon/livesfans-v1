import { AccessType, Prisma, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { createPlaybackToken } from "@/modules/streaming/playback-token";

export interface PreviewAuthResult {
  allowed: boolean;
  reason?: "LIVE_NOT_FOUND" | "PREVIEW_DISABLED" | "PREVIEW_EXHAUSTED";
  accessType?: "SUBSCRIPTION" | "PREVIEW";
  remainingSeconds: number;
  expiresAt?: string;
  playbackToken?: string;
  playerType?: string;
  embedType?: string | null;
}

export function computeRemainingSeconds(
  expiresAt: Date,
  now: Date = new Date()
): number {
  const diffMs = expiresAt.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / 1000));
}

export async function authorizeLivePlayback(
  userId: string,
  liveId: string,
  meta: { ipAddress?: string | null; userAgent?: string | null; sessionId?: string | null } = {}
): Promise<PreviewAuthResult> {
  const now = new Date();

  const live = await prisma.live.findUnique({
    where: { id: liveId, status: "PUBLISHED" },
    select: {
      id: true,
      playerType: true,
      embedType: true,
      previewEnabled: true,
      previewDurationSeconds: true,
    },
  });

  if (!live) {
    return { allowed: false, reason: "LIVE_NOT_FOUND", remainingSeconds: 0 };
  }

  // 1. Verifica assinatura ativa no MySQL
  const activeSub = await prisma.liveSubscription.findFirst({
    where: {
      userId,
      liveId,
      status: SubscriptionStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true, expiresAt: true },
  });

  if (activeSub) {
    // Token temporário de 15 minutos para sessão assinada (renovável pelo cliente)
    const tokenExpDate = new Date(now.getTime() + 15 * 60 * 1000);
    const effectiveExp =
      activeSub.expiresAt && activeSub.expiresAt < tokenExpDate
        ? activeSub.expiresAt
        : tokenExpDate;

    const playbackToken = createPlaybackToken({
      userId,
      liveId,
      accessType: "SUBSCRIPTION",
      exp: Math.floor(effectiveExp.getTime() / 1000),
    });

    await prisma.liveAccessLog.create({
      data: {
        userId,
        liveId,
        accessType: AccessType.SUBSCRIPTION,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
        sessionId: meta.sessionId ?? null,
      },
    });

    return {
      allowed: true,
      accessType: "SUBSCRIPTION",
      remainingSeconds: activeSub.expiresAt
        ? computeRemainingSeconds(activeSub.expiresAt, now)
        : 86400,
      expiresAt: effectiveExp.toISOString(),
      playbackToken,
      playerType: live.playerType,
      embedType: live.embedType,
    };
  }

  // 2. Sem assinatura: verifica regra de prévia única de 60 segundos
  if (!live.previewEnabled) {
    return { allowed: false, reason: "PREVIEW_DISABLED", remainingSeconds: 0 };
  }

  const durationSeconds = Math.min(60, Math.max(10, live.previewDurationSeconds));

  let preview = await prisma.livePreview.findUnique({
    where: { userId_liveId: { userId, liveId } },
  });

  if (!preview) {
    const expiresAt = new Date(now.getTime() + durationSeconds * 1000);
    try {
      preview = await prisma.livePreview.create({
        data: {
          userId,
          liveId,
          startedAt: now,
          expiresAt,
          consumedSeconds: 0,
          completed: false,
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      });
    } catch (err) {
      // Trata concorrência de múltiplas abas respeitando a constraint UNIQUE (user_id, live_id)
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        preview = await prisma.livePreview.findUnique({
          where: { userId_liveId: { userId, liveId } },
        });
      } else {
        throw err;
      }
    }
  }

  if (!preview) {
    return { allowed: false, reason: "PREVIEW_EXHAUSTED", remainingSeconds: 0 };
  }

  const remaining = computeRemainingSeconds(preview.expiresAt, now);

  if (preview.completed || remaining <= 0) {
    if (!preview.completed) {
      await prisma.livePreview.update({
        where: { id: preview.id },
        data: { completed: true, consumedSeconds: durationSeconds },
      });
    }
    return {
      allowed: false,
      reason: "PREVIEW_EXHAUSTED",
      remainingSeconds: 0,
      expiresAt: preview.expiresAt.toISOString(),
    };
  }

  const playbackToken = createPlaybackToken({
    userId,
    liveId,
    accessType: "PREVIEW",
    exp: Math.floor(preview.expiresAt.getTime() / 1000),
  });

  await prisma.liveAccessLog.create({
    data: {
      userId,
      liveId,
      accessType: AccessType.PREVIEW,
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
      sessionId: meta.sessionId ?? null,
    },
  });

  return {
    allowed: true,
    accessType: "PREVIEW",
    remainingSeconds: remaining,
    expiresAt: preview.expiresAt.toISOString(),
    playbackToken,
    playerType: live.playerType,
    embedType: live.embedType,
  };
}
