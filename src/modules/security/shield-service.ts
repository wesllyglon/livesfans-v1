import { Prisma, SecuritySeverity } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export async function logSecurityEvent(params: {
  userId?: string | null;
  type: string;
  severity?: SecuritySeverity;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Prisma.InputJsonValue;
}) {
  return prisma.securityEvent.create({
    data: {
      userId: params.userId ?? null,
      type: params.type,
      severity: params.severity ?? SecuritySeverity.MEDIUM,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      detailsJson: params.details ?? undefined,
    },
  });
}

/**
 * Limita sessões simultâneas por usuário, desativando as mais antigas acima do limite.
 */
export async function enforceConcurrentSessionLimit(
  userId: string,
  maxActiveSessions = 3
) {
  const active = await prisma.userSession.findMany({
    where: { userId, isActive: true },
    orderBy: { lastSeenAt: "desc" },
    select: { id: true },
  });

  if (active.length <= maxActiveSessions) {
    return { revokedCount: 0 };
  }

  const toRevoke = active.slice(maxActiveSessions).map((s) => s.id);
  await prisma.userSession.updateMany({
    where: { id: { in: toRevoke } },
    data: { isActive: false },
  });

  await logSecurityEvent({
    userId,
    type: "CONCURRENT_SESSION_LIMIT_ENFORCED",
    severity: SecuritySeverity.LOW,
    details: { revokedCount: toRevoke.length, maxActiveSessions },
  });

  return { revokedCount: toRevoke.length };
}
