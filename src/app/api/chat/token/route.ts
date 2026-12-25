import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdultUser } from "@/lib/permissions/rbac";
import { authorizeChatRoomAccess } from "@/modules/chat/service";
import {
  createAblyTokenRequest,
  getLiveChatChannelName,
} from "@/services/ably/client";

const tokenSchema = z.object({
  liveId: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  const { error, user } = await requireAdultUser();
  if (error || !user) return error;

  const body = await request.json();
  const parsed = tokenSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "liveId inválido." }, { status: 400 });
  }

  const access = await authorizeChatRoomAccess(user.id, parsed.data.liveId);
  if (!access.allowed) {
    return NextResponse.json(
      { error: "Sem permissão para acessar este chat.", reason: access.reason },
      { status: 403 }
    );
  }

  const channelName = getLiveChatChannelName(parsed.data.liveId);
  const tokenRequest = createAblyTokenRequest({
    clientId: user.id,
    channelName,
  });

  return NextResponse.json(
    {
      channelName,
      ablyEnabled: Boolean(tokenRequest),
      tokenRequest,
    },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}
