import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const items = await prisma.seoSitemap
    .findMany({
      orderBy: { name: "asc" },
    })
    .catch(() => []);

  return NextResponse.json({ items }, { status: 200 });
}
