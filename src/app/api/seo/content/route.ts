import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "@/modules/seo/constants";
import type { SupportedLocale } from "@/modules/seo/types";

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const sp = request.nextUrl.searchParams;
  const locale = sp.get("locale") as SupportedLocale | null;
  const take = Math.min(50, Math.max(1, Number(sp.get("take") ?? 20)));

  const items = await prisma.seoContent
    .findMany({
      where: locale ? { locale: toPrismaLocale(locale) } : undefined,
      orderBy: { updatedAt: "desc" },
      take,
      include: {
        _count: { select: { versions: true } },
      },
    })
    .catch(() => []);

  return NextResponse.json({ items }, { status: 200 });
}
