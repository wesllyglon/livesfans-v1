import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/permissions/rbac";
import { prisma } from "@/lib/database/prisma";
import { runSeoAutomationJob } from "@/modules/seo/automation-service";

const runSchema = z.object({
  scheduleType: z.enum(["DAILY", "WEEKLY", "MONTHLY", "MANUAL"]).default("MANUAL"),
});

export async function GET() {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const logs = await prisma.seoAutomationLog
    .findMany({
      orderBy: { startedAt: "desc" },
      take: 30,
    })
    .catch(() => []);

  return NextResponse.json({ logs }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const headerSecret = request.headers.get("x-cron-secret");

  if (!cronSecret || headerSecret !== cronSecret) {
    const { error } = await requireAdmin("appearance:manage");
    if (error) return error;
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = runSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Tipo de agendamento inválido." },
        { status: 400 }
      );
    }

    const result = await runSeoAutomationJob(parsed.data.scheduleType);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao executar rotina de automação SEO." },
      { status: 500 }
    );
  }
}
