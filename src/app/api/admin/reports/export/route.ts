import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireAdmin } from "@/lib/permissions/rbac";

export async function GET() {
  const { error, admin } = await requireAdmin("finance:manage");
  if (error || !admin) return error;

  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    include: {
      user: { select: { email: true } },
      live: { select: { title: true } },
    },
  });

  const header = "id,user_email,live_title,provider,method,amount_cents,currency,status,created_at";
  const rows = payments.map((p) =>
    [
      p.id,
      `"${p.user.email.replace(/"/g, '""')}"`,
      `"${p.live.title.replace(/"/g, '""')}"`,
      p.provider,
      p.method,
      p.amountCents,
      p.currency,
      p.status,
      p.createdAt.toISOString(),
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="livesfans-payments.csv"',
    },
  });
}
