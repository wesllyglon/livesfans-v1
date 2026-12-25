import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";
import { updateAdvertisementSchema } from "@/modules/advertisements/schemas";
import { updateAdminAdvertisement } from "@/modules/advertisements/service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("ads:manage");
  if (error || !admin) return error;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateAdvertisementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const ad = await updateAdminAdvertisement(id, parsed.data, admin.id);
  return NextResponse.json({ advertisement: ad }, { status: 200 });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("ads:manage");
  if (error || !admin) return error;

  const { id } = await context.params;
  await prisma.advertisement.delete({ where: { id } });
  return NextResponse.json({ deleted: true }, { status: 200 });
}
