import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdultUser } from "@/lib/permissions/rbac";
import { authorizeLivePlayback } from "@/modules/previews/service";

const authorizeSchema = z.object({
  liveId: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  const { error, user } = await requireAdultUser();
  if (error || !user) return error;

  try {
    const body = await request.json();
    const parsed = authorizeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "ID da transmissão inválido." },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const result = await authorizeLivePlayback(user.id, parsed.data.liveId, {
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
      sessionId: user.sessionToken ?? null,
    });

    if (!result.allowed) {
      const statusCode = result.reason === "LIVE_NOT_FOUND" ? 404 : 403;
      return NextResponse.json(result, {
        status: statusCode,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao autorizar reprodução." },
      { status: 500 }
    );
  }
}
