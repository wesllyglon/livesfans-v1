import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";
import { adminCategoryCreateSchema } from "@/modules/lives/admin-schemas";
import { slugify } from "@/modules/lives/admin-service";

export async function GET() {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  const categories = await prisma.liveCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { lives: true } } },
  });

  return NextResponse.json({ categories }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  try {
    const body = await request.json();
    const parsed = adminCategoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados de categoria inválidos." },
        { status: 400 }
      );
    }

    const slug = parsed.data.slug ?? slugify(parsed.data.name);
    const category = await prisma.liveCategory.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        adminId: admin.id,
        action: "CATEGORY_CREATED",
        targetType: "LiveCategory",
        targetId: category.id,
        detailsJson: { name: category.name, slug: category.slug },
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao criar categoria." },
      { status: 500 }
    );
  }
}
