import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { getPlatformConversionSummary } from "@/modules/seo/analytics-service";
import { fetchSearchConsoleMetrics } from "@/modules/seo/integrations-service";

export async function GET() {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const endDate = new Date().toISOString().slice(0, 10);
  const startDate = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [conversions, searchConsole] = await Promise.all([
    getPlatformConversionSummary(),
    fetchSearchConsoleMetrics({ startDate, endDate, rowLimit: 50 }),
  ]);

  return NextResponse.json(
    {
      conversions,
      searchConsole,
    },
    { status: 200 }
  );
}
