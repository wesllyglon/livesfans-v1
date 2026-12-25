import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { themeSettingsSchema } from "@/modules/appearance/schemas";
import {
  getAppearanceState,
  publishAppearanceDraft,
  saveAppearanceDraft,
} from "@/modules/appearance/service";

export async function GET() {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  const state = await getAppearanceState();
  return NextResponse.json(state, { status: 200 });
}

export async function PATCH(request: NextRequest) {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  const body = await request.json();
  const parsed = themeSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Configuração visual inválida.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const draft = await saveAppearanceDraft(parsed.data, admin.id);
  return NextResponse.json({ draft }, { status: 200 });
}

export async function POST() {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  const published = await publishAppearanceDraft(admin.id);
  return NextResponse.json({ published }, { status: 200 });
}
