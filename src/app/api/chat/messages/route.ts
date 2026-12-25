import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin, requireAdultUser } from "@/lib/permissions/rbac";
import { chatMessageSchema } from "@/modules/chat/antispam";
import {
  authorizeChatRoomAccess,
  listRoomMessages,
  sendChatMessage,
} from "@/modules/chat/service";

export async function GET(request: NextRequest) {
  const { error, user } = await requireAdultUser();
  if (error || !user) return error;

  const liveId = request.nextUrl.searchParams.get("liveId");
  if (!liveId) {
    return NextResponse.json({ error: "liveId obrigatório." }, { status: 400 });
  }

  const access = await authorizeChatRoomAccess(user.id, liveId);
  if (!access.allowed || !access.room) {
    return NextResponse.json(
      { error: "Acesso ao chat negado.", reason: access.reason },
      { status: 403 }
    );
  }

  const messages = await listRoomMessages(access.room.id, 50);
  return NextResponse.json(
    { messages: messages.reverse() },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const { error, user } = await requireAdultUser();
  if (error || !user) return error;

  try {
    const body = await request.json();
    const parsed = chatMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Mensagem inválida." },
        { status: 400 }
      );
    }

    const message = await sendChatMessage({
      userId: user.id,
      userName: user.name ?? "Assinante",
      liveId: parsed.data.liveId,
      content: parsed.data.content,
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "CHAT_RATE_LIMITED") {
        return NextResponse.json(
          { error: "Envio muito rápido. Aguarde alguns segundos." },
          { status: 429 }
        );
      }
      if (err.message === "USER_MUTED") {
        return NextResponse.json(
          { error: "Você está temporariamente silenciado neste chat." },
          { status: 403 }
        );
      }
      if (err.message.startsWith("SPAM_FILTER:")) {
        return NextResponse.json(
          { error: err.message.replace("SPAM_FILTER:", "") },
          { status: 400 }
        );
      }
      if (err.message === "ACCESS_DENIED" || err.message === "USER_BANNED") {
        return NextResponse.json(
          { error: "Sem permissão para enviar mensagens." },
          { status: 403 }
        );
      }
    }

    return NextResponse.json(
      { error: "Erro ao enviar mensagem." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { error, admin } = await requireAdmin("chat:moderate");
  if (error || !admin) return error;

  const messageId = request.nextUrl.searchParams.get("id");
  if (!messageId) {
    return NextResponse.json(
      { error: "ID da mensagem obrigatório." },
      { status: 400 }
    );
  }

  await prisma.chatMessage.update({
    where: { id: messageId },
    data: { isDeleted: true, deletedById: admin.userId },
  });

  return NextResponse.json({ deleted: true }, { status: 200 });
}
