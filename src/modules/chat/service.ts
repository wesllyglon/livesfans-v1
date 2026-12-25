import { ChatModerationAction, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  getLiveChatChannelName,
  publishToAblyChannel,
} from "@/services/ably/client";
import { sanitizeAndValidateChatContent } from "./antispam";

export async function authorizeChatRoomAccess(userId: string, liveId: string) {
  const now = new Date();

  const [admin, activeSub, activePreview, room] = await Promise.all([
    prisma.admin.findUnique({ where: { userId }, select: { id: true } }),
    prisma.liveSubscription.findFirst({
      where: {
        userId,
        liveId,
        status: SubscriptionStatus.ACTIVE,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { id: true },
    }),
    prisma.livePreview.findUnique({
      where: { userId_liveId: { userId, liveId } },
      select: { expiresAt: true, completed: true },
    }),
    prisma.chatRoom.findUnique({
      where: { liveId },
      select: { id: true, isEnabled: true, slowModeSeconds: true },
    }),
  ]);

  if (!room || !room.isEnabled) {
    return { allowed: false, reason: "CHAT_DISABLED" as const, room: null };
  }

  const hasValidPreview =
    Boolean(activePreview) &&
    !activePreview?.completed &&
    (activePreview?.expiresAt.getTime() ?? 0) > now.getTime();

  if (!admin && !activeSub && !hasValidPreview) {
    return { allowed: false, reason: "ACCESS_DENIED" as const, room: null };
  }

  // Verifica se usuário está banido na sala
  const activeBan = await prisma.chatModeration.findFirst({
    where: {
      roomId: room.id,
      targetUserId: userId,
      action: ChatModerationAction.BAN,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true },
  });

  if (activeBan) {
    return { allowed: false, reason: "USER_BANNED" as const, room: null };
  }

  return { allowed: true, reason: null, room };
}

export async function listRoomMessages(roomId: string, limit = 50) {
  return prisma.chatMessage.findMany({
    where: { roomId, isDeleted: false },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      content: true,
      createdAt: true,
      user: {
        select: { id: true, name: true },
      },
    },
  });
}

export async function sendChatMessage(params: {
  userId: string;
  userName: string;
  liveId: string;
  content: string;
}) {
  const access = await authorizeChatRoomAccess(params.userId, params.liveId);
  if (!access.allowed || !access.room) {
    throw new Error(access.reason ?? "ACCESS_DENIED");
  }

  const now = new Date();
  const activeMute = await prisma.chatModeration.findFirst({
    where: {
      roomId: access.room.id,
      targetUserId: params.userId,
      action: ChatModerationAction.MUTE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true },
  });

  if (activeMute) {
    throw new Error("USER_MUTED");
  }

  const windowSec = Math.max(2, access.room.slowModeSeconds || 3);
  const rate = checkRateLimit(
    `chat:${access.room.id}:${params.userId}`,
    3,
    windowSec * 1000
  );
  if (!rate.allowed) {
    throw new Error("CHAT_RATE_LIMITED");
  }

  const checked = sanitizeAndValidateChatContent(params.content);
  if (!checked.valid) {
    throw new Error(`SPAM_FILTER:${checked.reason}`);
  }

  const created = await prisma.chatMessage.create({
    data: {
      roomId: access.room.id,
      userId: params.userId,
      content: checked.sanitized,
    },
    select: {
      id: true,
      content: true,
      createdAt: true,
      user: { select: { id: true, name: true } },
    },
  });

  const channel = getLiveChatChannelName(params.liveId);
  await publishToAblyChannel(channel, "message", {
    id: created.id,
    content: created.content,
    createdAt: created.createdAt.toISOString(),
    user: { id: params.userId, name: params.userName },
  }).catch(() => null);

  return created;
}
