import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { trackAdEventSchema } from "@/modules/advertisements/schemas";
import {
  getActiveAdsByPosition,
  trackAdEvent,
} from "@/modules/advertisements/service";

export async function GET(request: NextRequest) {
  const position = request.nextUrl.searchParams.get("position") ?? "homepage";
  const ads = await getActiveAdsByPosition(position).catch(() => []);
  return NextResponse.json({ ads }, { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = trackAdEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Evento inválido." }, { status: 400 });
    }

    const user = await getCurrentUserSession().catch(() => null);
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

    await trackAdEvent({
      advertisementId: parsed.data.advertisementId,
      event: parsed.data.event,
      userId: user?.id ?? null,
      ipAddress: ip,
    });

    return NextResponse.json({ recorded: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao registrar métrica." },
      { status: 500 }
    );
  }
}
