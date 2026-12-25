import { PaymentProvider, PaymentStatus, SubscriptionStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";
import { refundMercadoPagoPayment } from "@/services/mercadopago/client";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("finance:manage");
  if (error || !admin) return error;

  const { id } = await context.params;
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) {
    return NextResponse.json(
      { error: "Pagamento não encontrado." },
      { status: 404 }
    );
  }

  if (
    payment.provider === PaymentProvider.MERCADOPAGO &&
    payment.externalPaymentId
  ) {
    await refundMercadoPagoPayment(payment.externalPaymentId);
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.REFUNDED, refundedAt: new Date() },
    }),
    prisma.liveSubscription.updateMany({
      where: { paymentId: payment.id },
      data: { status: SubscriptionStatus.REFUNDED },
    }),
    prisma.adminAuditLog.create({
      data: {
        adminId: admin.id,
        action: "PAYMENT_REFUNDED",
        targetType: "Payment",
        targetId: payment.id,
        detailsJson: { provider: payment.provider, amountCents: payment.amountCents },
      },
    }),
  ]);

  return NextResponse.json({ refunded: true }, { status: 200 });
}
