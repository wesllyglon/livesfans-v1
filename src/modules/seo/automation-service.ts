import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { runTechnicalSeoAudit } from "./audit-service";
import { getInternationalCoverageReport } from "./markets-service";
import {
  generateArticlesSitemapXml,
  generateCategoriesSitemapXml,
  generateCreatorsSitemapXml,
  generateImagesSitemapXml,
  generateLivesSitemapXml,
  generateSitemapIndexXml,
} from "./sitemap-service";

export type AutomationScheduleType = "DAILY" | "WEEKLY" | "MONTHLY" | "MANUAL";

export async function runSeoAutomationJob(
  scheduleType: AutomationScheduleType
) {
  const jobName = `seo_automation_${scheduleType.toLowerCase()}`;

  // Previne execução duplicada simultânea
  const activeRun = await prisma.seoAutomationLog
    .findFirst({
      where: {
        jobName,
        status: "RUNNING",
        startedAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
      },
    })
    .catch(() => null);

  if (activeRun) {
    return { skipped: true, reason: "JOB_ALREADY_RUNNING", logId: activeRun.id };
  }

  const log = await prisma.seoAutomationLog.create({
    data: {
      jobName,
      scheduleType,
      status: "RUNNING",
    },
  });

  try {
    let itemsProcessed = 0;
    let summary: Record<string, unknown> = {};

    if (scheduleType === "DAILY" || scheduleType === "MANUAL") {
      await Promise.all([
        generateSitemapIndexXml(),
        generateLivesSitemapXml(),
        generateCreatorsSitemapXml(),
        generateCategoriesSitemapXml(),
        generateArticlesSitemapXml(),
        generateImagesSitemapXml(),
      ]);
      itemsProcessed += 6;
      summary = { ...summary, sitemapsRefreshed: 6 };
    }

    if (scheduleType === "WEEKLY" || scheduleType === "MANUAL") {
      const audit = await runTechnicalSeoAudit(scheduleType);
      itemsProcessed += audit.pagesScanned;
      summary = {
        ...summary,
        auditId: audit.id,
        auditScore: audit.score,
        issuesFound:
          audit.criticalCount +
          audit.highCount +
          audit.mediumCount +
          audit.lowCount,
      };
    }

    if (scheduleType === "MONTHLY") {
      const coverage = await getInternationalCoverageReport();
      itemsProcessed += coverage.length;
      summary = { ...summary, internationalCoverage: coverage };
    }

    const finished = await prisma.seoAutomationLog.update({
      where: { id: log.id },
      data: {
        status: "SUCCESS",
        itemsProcessed,
        summaryJson: summary as Prisma.InputJsonValue,
        finishedAt: new Date(),
      },
    });

    return { skipped: false, log: finished };
  } catch (err) {
    await prisma.seoAutomationLog.update({
      where: { id: log.id },
      data: {
        status: "FAILED",
        errorMessage: err instanceof Error ? err.message : "AUTOMATION_ERROR",
        finishedAt: new Date(),
      },
    });
    throw err;
  }
}
