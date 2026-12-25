import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { listKeywords } from "@/modules/seo/keyword-service";
import {
  getKeywordCannibalizationReport,
  scoreKeywordOpportunity,
} from "@/modules/seo/keyword-intelligence";
import type { SupportedLocale } from "@/modules/seo/types";

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const sp = request.nextUrl.searchParams;
  const locale = (sp.get("locale") as SupportedLocale | null) ?? undefined;
  const clusterGroup = sp.get("group") ?? undefined;
  const priority = sp.get("priority") ?? undefined;
  const q = sp.get("q") ?? undefined;
  const take = Math.min(100, Math.max(1, Number(sp.get("take") ?? 50)));
  const skip = Math.max(0, Number(sp.get("skip") ?? 0));

  const [{ items, total }, cannibalization] = await Promise.all([
    listKeywords({ locale, clusterGroup, priority, q, take, skip }),
    getKeywordCannibalizationReport(locale),
  ]);

  const enriched = items.map((item) => ({
    ...item,
    opportunity: scoreKeywordOpportunity({
      keyword: item.keyword,
      intent: item.intent,
      priority: item.priority,
      searchVolume: item.searchVolume,
      difficulty: item.difficulty,
      targetPath: item.targetPath,
    }),
  }));

  return NextResponse.json(
    {
      items: enriched,
      total,
      take,
      skip,
      cannibalizationCount: cannibalization.length,
      cannibalization,
    },
    { status: 200 }
  );
}
