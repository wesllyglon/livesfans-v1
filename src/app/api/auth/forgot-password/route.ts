import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { forgotPasswordSchema } from "@/modules/authentication/schemas";
import { createPasswordReset } from "@/modules/authentication/service";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkRateLimit(`forgot-password:${ip}`, 5, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde antes de tentar novamente." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
    }

    await createPasswordReset(parsed.data.email);

    // Resposta neutra para evitar enumeração de contas
    return NextResponse.json(
      {
        message:
          "Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar solicitação." },
      { status: 500 }
    );
  }
}
