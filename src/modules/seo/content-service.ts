import {
  Prisma,
  SeoApprovalStatus,
  SeoContentStatus,
  SeoEntityType,
  SeoJobStatus,
} from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "./constants";
import { validateSeoMetadata } from "./validator";
import {
  executeAiCompletion,
  getConfiguredAiProvider,
  type AiGenerationRequest,
} from "./ai-provider";
import type { SupportedLocale } from "./types";

export interface ContentQualityReport {
  score: number;
  passed: boolean;
  wordCount: number;
  hasH2: boolean;
  issues: string[];
}

export function evaluateContentQuality(params: {
  seoTitle: string;
  metaDescription: string;
  h1Title: string;
  bodyMarkdown: string;
}): ContentQualityReport {
  const issues: string[] = [];
  let score = 100;

  const metaCheck = validateSeoMetadata({
    seoTitle: params.seoTitle,
    metaDescription: params.metaDescription,
  });

  for (const issue of metaCheck.issues) {
    issues.push(issue.message);
    if (issue.severity === "ERROR") score -= 25;
    else score -= 8;
  }

  if (!params.h1Title.trim() || params.h1Title.trim().length < 10) {
    issues.push("H1 deve possuir pelo menos 10 caracteres.");
    score -= 15;
  }

  const words = params.bodyMarkdown
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;

  if (wordCount < 150) {
    issues.push("Conteúdo muito curto (mínimo recomendado: 150 palavras).");
    score -= 25;
  }

  const hasH2 = /^##\s+/m.test(params.bodyMarkdown);
  if (!hasH2) {
    issues.push("Adicione subtítulos H2 (##) para estruturar o conteúdo.");
    score -= 10;
  }

  const finalScore = Math.max(0, score);
  return {
    score: finalScore,
    passed: finalScore >= 60 && metaCheck.valid,
    wordCount,
    hasH2,
    issues,
  };
}

export async function createOrUpdateSeoContent(params: {
  id?: string;
  slug: string;
  locale: SupportedLocale;
  title: string;
  seoTitle: string;
  metaDescription: string;
  h1Title: string;
  excerpt?: string | null;
  bodyMarkdown: string;
  categorySlug?: string | null;
  aiGenerated?: boolean;
  authorId?: string;
  changeReason?: string;
}) {
  const prismaLocale = toPrismaLocale(params.locale);
  const cleanSlug = params.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

  const quality = evaluateContentQuality({
    seoTitle: params.seoTitle,
    metaDescription: params.metaDescription,
    h1Title: params.h1Title,
    bodyMarkdown: params.bodyMarkdown,
  });

  return prisma.$transaction(async (tx) => {
    const existing = params.id
      ? await tx.seoContent.findUnique({ where: { id: params.id } })
      : await tx.seoContent.findUnique({
          where: { slug_locale: { slug: cleanSlug, locale: prismaLocale } },
        });

    const content = existing
      ? await tx.seoContent.update({
          where: { id: existing.id },
          data: {
            title: params.title.trim(),
            seoTitle: params.seoTitle.trim(),
            metaDescription: params.metaDescription.trim(),
            h1Title: params.h1Title.trim(),
            excerpt: params.excerpt ?? null,
            bodyMarkdown: params.bodyMarkdown,
            categorySlug: params.categorySlug ?? null,
            qualityScore: quality.score,
            status: SeoContentStatus.REVIEW,
          },
        })
      : await tx.seoContent.create({
          data: {
            slug: cleanSlug,
            locale: prismaLocale,
            title: params.title.trim(),
            seoTitle: params.seoTitle.trim(),
            metaDescription: params.metaDescription.trim(),
            h1Title: params.h1Title.trim(),
            excerpt: params.excerpt ?? null,
            bodyMarkdown: params.bodyMarkdown,
            categorySlug: params.categorySlug ?? null,
            qualityScore: quality.score,
            status: SeoContentStatus.DRAFT,
            aiGenerated: params.aiGenerated ?? false,
            authorId: params.authorId ?? null,
          },
        });

    const lastVersion = await tx.seoContentVersion.findFirst({
      where: { contentId: content.id },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true },
    });

    const nextVersion = (lastVersion?.versionNumber ?? 0) + 1;
    await tx.seoContentVersion.create({
      data: {
        contentId: content.id,
        versionNumber: nextVersion,
        snapshotJson: {
          title: content.title,
          seoTitle: content.seoTitle,
          metaDescription: content.metaDescription,
          h1Title: content.h1Title,
          excerpt: content.excerpt,
          bodyMarkdown: content.bodyMarkdown,
        } as Prisma.InputJsonValue,
        changeReason: params.changeReason ?? "Edição editorial",
        createdById: params.authorId ?? null,
      },
    });

    return { content, quality, versionNumber: nextVersion };
  });
}

export async function approveAndPublishSeoContent(params: {
  contentId: string;
  adminUserId: string;
  approve: boolean;
  reviewNote?: string;
}) {
  const existing = await prisma.seoContent.findUnique({
    where: { id: params.contentId },
  });
  if (!existing) {
    throw new Error("CONTENT_NOT_FOUND");
  }

  if (params.approve) {
    const quality = evaluateContentQuality({
      seoTitle: existing.seoTitle,
      metaDescription: existing.metaDescription,
      h1Title: existing.h1Title,
      bodyMarkdown: existing.bodyMarkdown,
    });
    if (!quality.passed) {
      throw new Error("CONTENT_QUALITY_BELOW_THRESHOLD");
    }
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.seoContent.update({
      where: { id: existing.id },
      data: params.approve
        ? {
            status: SeoContentStatus.PUBLISHED,
            approvedById: params.adminUserId,
            publishedAt: existing.publishedAt ?? new Date(),
          }
        : {
            status: SeoContentStatus.DRAFT,
          },
    });

    await tx.seoApprovalQueue.updateMany({
      where: {
        entityType: SeoEntityType.ARTICLE,
        entityId: existing.id,
        status: SeoApprovalStatus.PENDING,
      },
      data: {
        status: params.approve
          ? SeoApprovalStatus.APPROVED
          : SeoApprovalStatus.REJECTED,
        reviewedById: params.adminUserId,
        reviewNote: params.reviewNote ?? null,
        reviewedAt: new Date(),
      },
    });

    return updated;
  });
}

export async function revertSeoContentToVersion(params: {
  contentId: string;
  versionNumber: number;
  adminUserId: string;
}) {
  const version = await prisma.seoContentVersion.findUnique({
    where: {
      contentId_versionNumber: {
        contentId: params.contentId,
        versionNumber: params.versionNumber,
      },
    },
  });

  if (!version) {
    throw new Error("CONTENT_VERSION_NOT_FOUND");
  }

  const snap = version.snapshotJson as {
    title: string;
    seoTitle: string;
    metaDescription: string;
    h1Title: string;
    excerpt?: string | null;
    bodyMarkdown: string;
  };

  return prisma.seoContent.update({
    where: { id: params.contentId },
    data: {
      title: snap.title,
      seoTitle: snap.seoTitle,
      metaDescription: snap.metaDescription,
      h1Title: snap.h1Title,
      excerpt: snap.excerpt ?? null,
      bodyMarkdown: snap.bodyMarkdown,
      status: SeoContentStatus.REVIEW,
      authorId: params.adminUserId,
    },
  });
}

export async function enqueueAndRunAiContentJob(params: {
  jobType: AiGenerationRequest["task"];
  entityType: SeoEntityType;
  entityKey: string;
  locale: SupportedLocale;
  promptContext: Record<string, unknown>;
  adminUserId: string;
}) {
  const config = await getConfiguredAiProvider();
  if (!config) {
    throw new Error("AI_PROVIDER_NOT_CONFIGURED");
  }

  const job = await prisma.seoAiJob.create({
    data: {
      jobType: params.jobType,
      entityType: params.entityType,
      entityKey: params.entityKey,
      locale: toPrismaLocale(params.locale),
      provider: config.provider,
      model: config.model,
      status: SeoJobStatus.PROCESSING,
      attempts: 1,
      inputJson: params.promptContext as Prisma.InputJsonValue,
      createdById: params.adminUserId,
    },
  });

  try {
    const result = await executeAiCompletion(config, {
      task: params.jobType,
      locale: params.locale,
      promptContext: params.promptContext,
    });

    const completedJob = await prisma.seoAiJob.update({
      where: { id: job.id },
      data: {
        status: SeoJobStatus.COMPLETED,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        costMicros: result.costMicros,
        outputJson: { text: result.text } as Prisma.InputJsonValue,
      },
    });

    await prisma.seoApprovalQueue.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityKey,
        actionType: `AI_${params.jobType}`,
        status: SeoApprovalStatus.PENDING,
        payloadJson: {
          jobId: completedJob.id,
          previewText: result.text.slice(0, 1000),
        } as Prisma.InputJsonValue,
        proposedById: params.adminUserId,
      },
    });

    return { job: completedJob, text: result.text };
  } catch (err) {
    await prisma.seoAiJob.update({
      where: { id: job.id },
      data: {
        status: SeoJobStatus.FAILED,
        errorMessage: err instanceof Error ? err.message : "AI_JOB_FAILED",
      },
    });
    throw err;
  }
}
