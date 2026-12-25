import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";
import { adminLiveCreateSchema } from "@/modules/lives/admin-schemas";
import { createAdminLive } from "@/modules/lives/admin-service";

export async function GET() {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  const lives = await prisma.live.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ lives }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  try {
    const body = await request.json();
    const parsed = adminLiveCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos para cadastro de transmissão.",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const live = await createAdminLive(parsed.data, admin.id, ip);

    return NextResponse.json({ live }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao cadastrar transmissão." },
      { status: 500 }
    );
  }
}
