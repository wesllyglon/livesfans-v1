import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";

export async function GET(request: NextRequest) {
  const { error, admin } = await requireAdmin("users:manage");
  if (error || !admin) return error;

  const q = request.nextUrl.searchParams.get("q")?.trim();
  const users = await prisma.user.findMany({
    where: q
      ? {
          OR: [{ name: { contains: q } }, { email: { contains: q } }],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      isAdultVerified: true,
      createdAt: true,
      _count: {
        select: {
          subscriptions: true,
          payments: true,
          previews: true,
        },
      },
    },
  });

  return NextResponse.json({ users }, { status: 200 });
}
