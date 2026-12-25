import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/permissions/rbac";
import { cancelUserSubscription } from "@/modules/subscriptions/service";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const { id } = await context.params;
  try {
    const updated = await cancelUserSubscription(user.id, id);
    return NextResponse.json({ subscription: updated }, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.message === "SUBSCRIPTION_NOT_FOUND") {
      return NextResponse.json(
        { error: "Assinatura não encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao cancelar assinatura." },
      { status: 500 }
    );
  }
}
