import { ChatModerationAction } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin, requireAdultUser } from "@/lib/permissions/rbac";

const moderateSchema = z.object({
  liveId: z.string().trim().min(1),
  targetUserId: z.string().trim().min(1),
  action: z.nativeEnum(ChatModerationAction),
  reason: z.string().trim().max(255).optional(),
  durationMinutes: z.coerce.number().int().min(1).max(43200).optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = moderateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados de moderação inválidos." },
      { status: 400 }
    );
  }

  const room = await prisma.chatRoom.findUnique({
    where: { liveId: parsed.data.liveId },
    select: { id: true },
  });
  if (!room) {
    return NextResponse.json(
      { error: "Sala de chat não encontrada." },
      { status: 404 }
    );
  }

  // Denúncia pode ser feita por qualquer usuário adulto autenticado
  if (parsed.data.action === ChatModerationAction.REPORT) {
    const { error, user } = await requireAdultUser();
    if (error || !user) return error;

    const record = await prisma.chatModeration.create({
      data: {
        roomId: room.id,
        targetUserId: parsed.data.targetUserId,
        moderatorId: user.id,
        action: ChatModerationAction.REPORT,
        reason: parsed.data.reason ?? "Denúncia de usuário",
      },
    });

    return NextResponse.json({ moderation: record }, { status: 201 });
  }

  // WARN, MUTE e BAN exigem permissão administrativa
  const { error, admin } = await requireAdmin("chat:moderate");
  if (error || !admin) return error;

  const expiresAt = parsed.data.durationMinutes
    ? new Date(Date.now() + parsed.data.durationMinutes * 60_000)
    : null;

  const record = await prisma.chatModeration.create({
    data: {
      roomId: room.id,
      targetUserId: parsed.data.targetUserId,
      moderatorId: admin.userId,
      action: parsed.data.action,
      reason: parsed.data.reason ?? null,
      expiresAt,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: admin.id,
      action: `CHAT_${parsed.data.action}`,
      targetType: "User",
      targetId: parsed.data.targetUserId,
      detailsJson: { roomId: room.id, reason: parsed.data.reason ?? null },
    },
  });

  return NextResponse.json({ moderation: record }, { status: 201 });
}
