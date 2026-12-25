import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const [audits, openIssues] = await Promise.all([
    prisma.seoAudit
      .findMany({
        orderBy: { startedAt: "desc" },
        take: 10,
      })
      .catch(() => []),
    prisma.seoIssue
      .findMany({
        where: { isResolved: false },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
      .catch(() => []),
  ]);

  return NextResponse.json({ audits, openIssues }, { status: 200 });
}
