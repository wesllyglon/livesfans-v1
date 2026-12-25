import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAuth } from "@/lib/permissions/rbac";

export async function GET() {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const sessions = await prisma.userSession.findMany({
    where: { userId: user.id, isActive: true },
    orderBy: { lastSeenAt: "desc" },
    select: {
      id: true,
      deviceName: true,
      ipAddress: true,
      lastSeenAt: true,
      expiresAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ sessions }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const sessionId = request.nextUrl.searchParams.get("id");

  if (sessionId) {
    await prisma.userSession.updateMany({
      where: { id: sessionId, userId: user.id },
      data: { isActive: false },
    });
  } else {
    await prisma.userSession.updateMany({
      where: { userId: user.id, isActive: true },
      data: { isActive: false },
    });
  }

  return NextResponse.json(
    { message: "Sessão(ões) encerrada(s) com sucesso." },
    { status: 200 }
  );
}
