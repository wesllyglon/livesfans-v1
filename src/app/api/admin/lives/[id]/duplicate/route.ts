import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { duplicateAdminLive } from "@/modules/lives/admin-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("lives:manage");
  if (error || !admin) return error;

  const { id } = await context.params;
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const live = await duplicateAdminLive(id, admin.id, ip);
    return NextResponse.json({ live }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "LIVE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Transmissão não encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao duplicar transmissão." },
      { status: 500 }
    );
  }
}
