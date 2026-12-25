import {
  PaymentMethod,
  PaymentProvider,
  PaymentStatus,
  SubscriptionStatus,
  UserStatus,
} from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";
import { calculateSubscriptionExpiry } from "@/modules/subscriptions/service";

const updateUserSchema = z.object({
  status: z.nativeEnum(UserStatus).optional(),
  grantLiveId: z.string().trim().min(1).optional(),
  grantDurationHours: z.coerce.number().int().min(1).max(8760).default(24),
  reason: z.string().trim().max(255).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, admin } = await requireAdmin("users:manage");
  if (error || !admin) return error;

  const { id: targetUserId } = await context.params;
  const body = await request.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  if (parsed.data.status) {
    await prisma.$transaction([
      prisma.user.update({
        where: { id: targetUserId },
        data: { status: parsed.data.status },
      }),
      prisma.adminAuditLog.create({
        data: {
          adminId: admin.id,
          action: `USER_STATUS_${parsed.data.status}`,
          targetType: "User",
          targetId: targetUserId,
          detailsJson: { reason: parsed.data.reason ?? null },
        },
      }),
    ]);
  }

  if (parsed.data.grantLiveId) {
    const now = new Date();
    const expiresAt = calculateSubscriptionExpiry(
      parsed.data.grantDurationHours,
      now
    );

    await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          userId: targetUserId,
          liveId: parsed.data.grantLiveId!,
          provider: PaymentProvider.MANUAL,
          method: PaymentMethod.ADMIN_GRANT,
          amountCents: 0,
          currency: "BRL",
          status: PaymentStatus.APPROVED,
          paidAt: now,
        },
      });

      await tx.liveSubscription.create({
        data: {
          userId: targetUserId,
          liveId: parsed.data.grantLiveId!,
          paymentId: payment.id,
          status: SubscriptionStatus.ACTIVE,
          startsAt: now,
          expiresAt,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          adminId: admin.id,
          action: "USER_MANUAL_ACCESS_GRANTED",
          targetType: "User",
          targetId: targetUserId,
          detailsJson: {
            liveId: parsed.data.grantLiveId,
            durationHours: parsed.data.grantDurationHours,
            reason: parsed.data.reason ?? null,
          },
        },
      });
    });
  }

  return NextResponse.json({ updated: true }, { status: 200 });
}
