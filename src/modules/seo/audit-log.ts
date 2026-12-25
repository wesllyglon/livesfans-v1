import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export async function recordSeoAdminAudit(params: {
  userId: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  const admin = await prisma.admin
    .findUnique({
      where: { userId: params.userId },
      select: { id: true },
    })
    .catch(() => null);

  if (!admin) return null;

  return prisma.adminAuditLog
    .create({
      data: {
        adminId: admin.id,
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId ?? null,
        detailsJson: (params.details ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        ipAddress: params.ipAddress ?? null,
      },
    })
    .catch(() => null);
}
