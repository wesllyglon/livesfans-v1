import { NextRequest, NextResponse } from "next/server";
import { verifyEmailByToken } from "@/modules/authentication/service";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { token?: string };
    if (!body?.token || body.token.length < 16) {
      return NextResponse.json({ error: "Token inválido." }, { status: 400 });
    }

    const result = await verifyEmailByToken(body.token);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_OR_EXPIRED_TOKEN"
    ) {
      return NextResponse.json(
        { error: "Token de verificação inválido ou expirado." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erro ao verificar e-mail." },
      { status: 500 }
    );
  }
}
