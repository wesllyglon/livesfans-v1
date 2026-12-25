import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { adminLiveUpdateSchema } from "@/modules/lives/admin-schemas";
import {
  deleteAdminLive,
  updateAdminLive,
} from "@/modules/lives/admin-service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = adminLiveUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos.",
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
    const live = await updateAdminLive(id, parsed.data, admin.id, ip);

    return NextResponse.json({ live }, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.message === "LIVE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Transmissão não encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao atualizar transmissão." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  const { id } = await context.params;
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    await deleteAdminLive(id, admin.id, ip);
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.message === "LIVE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Transmissão não encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao excluir transmissão." },
      { status: 500 }
    );
  }
}
