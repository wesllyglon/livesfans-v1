import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";
import { createAdvertisementSchema } from "@/modules/advertisements/schemas";
import { createAdminAdvertisement } from "@/modules/advertisements/service";

export async function GET() {
  const { error, admin } = await requireAdmin("ads:manage");
  if (error || !admin) return error;

  const advertisements = await prisma.advertisement.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ advertisements }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("ads:manage");
  if (error || !admin) return error;

  const body = await request.json();
  const parsed = createAdvertisementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dados de anúncio inválidos.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const ad = await createAdminAdvertisement(parsed.data, admin.id);
  return NextResponse.json({ advertisement: ad }, { status: 201 });
}
