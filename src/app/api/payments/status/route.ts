import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAuth } from "@/lib/permissions/rbac";

export async function GET(request: NextRequest) {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const paymentId = request.nextUrl.searchParams.get("paymentId");
  if (!paymentId) {
    return NextResponse.json(
      { error: "paymentId obrigatório." },
      { status: 400 }
    );
  }

  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, userId: user.id },
    select: {
      id: true,
      status: true,
      paidAt: true,
      live: { select: { slug: true } },
    },
  });

  if (!payment) {
    return NextResponse.json(
      { error: "Pagamento não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json(payment, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}
