import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { prisma } from "@/lib/database/prisma";
import { getPlatformConversionSummary } from "@/modules/seo/analytics-service";
import { listSeoIntegrationsSafe } from "@/modules/seo/integrations-service";
import { listSeoMarkets } from "@/modules/seo/markets-service";

export async function GET() {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const [
    keywordsCount,
    keywordGroupsCount,
    publishedContentCount,
    pendingApprovalsCount,
    creatorsCount,
    publishedLivesCount,
    redirectsCount,
    backlinksCount,
    latestAudit,
    sitemaps,
    recentLogs,
    markets,
    integrations,
    conversions,
  ] = await Promise.all([
    prisma.seoKeyword.count().catch(() => 0),
    prisma.seoKeywordGroup.count().catch(() => 0),
    prisma.seoContent.count({ where: { status: "PUBLISHED" } }).catch(() => 0),
    prisma.seoApprovalQueue
      .count({ where: { status: "PENDING" } })
      .catch(() => 0),
    prisma.creator.count({ where: { isActive: true } }).catch(() => 0),
    prisma.live.count({ where: { status: "PUBLISHED" } }).catch(() => 0),
    prisma.seoRedirect.count({ where: { isActive: true } }).catch(() => 0),
    prisma.seoBacklink.count().catch(() => 0),
    prisma.seoAudit
      .findFirst({
        orderBy: { startedAt: "desc" },
        include: { issues: { take: 20, orderBy: { createdAt: "desc" } } },
      })
      .catch(() => null),
    prisma.seoSitemap.findMany({ orderBy: { name: "asc" } }).catch(() => []),
    prisma.seoAutomationLog
      .findMany({ orderBy: { startedAt: "desc" }, take: 15 })
      .catch(() => []),
    listSeoMarkets(),
    listSeoIntegrationsSafe(),
    getPlatformConversionSummary(),
  ]);

  return NextResponse.json(
    {
      summary: {
        keywordsCount,
        keywordGroupsCount,
        publishedContentCount,
        pendingApprovalsCount,
        creatorsCount,
        publishedLivesCount,
        redirectsCount,
        backlinksCount,
      },
      latestAudit,
      sitemaps,
      recentLogs,
      markets,
      integrations,
      conversions,
    },
    { status: 200 }
  );
}
