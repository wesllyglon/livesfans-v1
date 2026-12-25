import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdultUser } from "@/lib/permissions/rbac";
import { verifyPlaybackToken } from "@/modules/streaming/playback-token";

export async function GET(request: NextRequest) {
  const { error, user } = await requireAdultUser();
  if (error || !user) return error;

  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json(
      { error: "Token de reprodução ausente." },
      { status: 400 }
    );
  }

  const payload = verifyPlaybackToken(token);
  if (!payload || payload.userId !== user.id) {
    return NextResponse.json(
      { error: "Token de reprodução inválido ou expirado." },
      { status: 403, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const live = await prisma.live.findUnique({
    where: { id: payload.liveId, status: "PUBLISHED" },
    select: {
      id: true,
      streamUrl: true,
      playerType: true,
      embedType: true,
    },
  });

  if (!live) {
    return NextResponse.json(
      { error: "Transmissão indisponível." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      streamUrl: live.streamUrl,
      playerType: live.playerType,
      embedType: live.embedType,
      accessType: payload.accessType,
      expiresAt: new Date(payload.exp * 1000).toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "private, no-store" },
    }
  );
}
