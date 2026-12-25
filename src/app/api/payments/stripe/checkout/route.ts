import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdultUser } from "@/lib/permissions/rbac";
import { initiateStripeCheckout } from "@/modules/payments/stripe-service";

const stripeCheckoutSchema = z.object({
  liveId: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  const { error, user } = await requireAdultUser();
  if (error || !user) return error;
  if (!user.email) {
    return NextResponse.json(
      { error: "E-mail do usuário não encontrado." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = stripeCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados de pagamento inválidos." },
        { status: 400 }
      );
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;

    const session = await initiateStripeCheckout({
      userId: user.id,
      userEmail: user.email,
      liveId: parsed.data.liveId,
      appUrl,
    });

    return NextResponse.json(session, {
      status: 201,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "LIVE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Transmissão não encontrada." },
        { status: 404 }
      );
    }
    if (err instanceof Error && err.message === "STRIPE_NOT_CONFIGURED") {
      return NextResponse.json(
        { error: "Stripe não configurado no ambiente." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao iniciar checkout Stripe." },
      { status: 500 }
    );
  }
}
