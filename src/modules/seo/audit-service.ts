import { SeoAuditSeverity } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { validateSeoMetadata } from "./validator";

export interface AuditFinding {
  severity: SeoAuditSeverity;
  category: string;
  url: string;
  message: string;
  recommendation: string;
}

export function computeAuditScore(findings: AuditFinding[]): number {
  let penalty = 0;
  for (const f of findings) {
    if (f.severity === SeoAuditSeverity.CRITICAL) penalty += 15;
    else if (f.severity === SeoAuditSeverity.HIGH) penalty += 8;
    else if (f.severity === SeoAuditSeverity.MEDIUM) penalty += 4;
    else penalty += 1;
  }
  return Math.max(0, 100 - penalty);
}

export async function runTechnicalSeoAudit(runType: string = "MANUAL") {
  const audit = await prisma.seoAudit.create({
    data: {
      runType,
      status: "RUNNING",
    },
  });

  const findings: AuditFinding[] = [];

  try {
    const [lives, creators, seoMetaRows, sitemaps] = await Promise.all([
      prisma.live.findMany({
        where: { status: "PUBLISHED" },
        select: { id: true, slug: true, title: true, description: true, coverImageUrl: true },
        take: 500,
      }),
      prisma.creator.findMany({
        where: { isActive: true },
        select: { id: true, slug: true, name: true, bio: true },
        take: 500,
      }),
      prisma.seoMetadata.findMany({
        select: { entityType: true, entityKey: true, locale: true, seoTitle: true, metaDescription: true, imageAltDefault: true, ogImageUrl: true },
        take: 1000,
      }),
      prisma.seoSitemap.findMany(),
    ]);

    const seenTitles = new Map<string, string>();
    for (const meta of seoMetaRows) {
      const key = `${meta.locale}::${meta.seoTitle.trim().toLowerCase()}`;
      if (seenTitles.has(key)) {
        findings.push({
          severity: SeoAuditSeverity.HIGH,
          category: "DUPLICATE_TITLE",
          url: `/${meta.entityType.toLowerCase()}/${meta.entityKey}`,
          message: `Título SEO duplicado detectado (${meta.locale}): "${meta.seoTitle}".`,
          recommendation: "Personalize o título SEO para torná-lo único.",
        });
      } else {
        seenTitles.set(key, meta.entityKey);
      }

      const check = validateSeoMetadata({
        seoTitle: meta.seoTitle,
        metaDescription: meta.metaDescription,
        ogImageUrl: meta.ogImageUrl,
        imageAltDefault: meta.imageAltDefault,
      });

      for (const issue of check.issues) {
        findings.push({
          severity:
            issue.severity === "ERROR"
              ? SeoAuditSeverity.HIGH
              : SeoAuditSeverity.LOW,
          category: "METADATA_QUALITY",
          url: `/${meta.entityType.toLowerCase()}/${meta.entityKey}`,
          message: issue.message,
          recommendation: "Ajuste o campo no editor de SEO por página.",
        });
      }
    }

    for (const live of lives) {
      if (!live.coverImageUrl) {
        findings.push({
          severity: SeoAuditSeverity.MEDIUM,
          category: "MISSING_IMAGE",
          url: `/lives/${live.slug}`,
          message: `Live "${live.title}" sem imagem de capa pública.`,
          recommendation: "Adicione uma capa otimizada com ALT descritivo.",
        });
      }
      if (!live.description || live.description.trim().length < 40) {
        findings.push({
          severity: SeoAuditSeverity.MEDIUM,
          category: "THIN_CONTENT",
          url: `/lives/${live.slug}`,
          message: `Live "${live.title}" possui descrição muito curta para indexação.`,
          recommendation: "Expanda a descrição pública com contexto original.",
        });
      }
    }

    for (const creator of creators) {
      if (!creator.bio || creator.bio.trim().length < 30) {
        findings.push({
          severity: SeoAuditSeverity.LOW,
          category: "CREATOR_PROFILE_INCOMPLETE",
          url: `/pt-br/criadores/${creator.slug}`,
          message: `Criador "${creator.name}" sem biografia suficiente (mantido em noindex).`,
          recommendation: "Complete a biografia pública antes de liberar indexação.",
        });
      }
    }

    for (const sm of sitemaps) {
      if (!sm.isValidXml) {
        findings.push({
          severity: SeoAuditSeverity.CRITICAL,
          category: "SITEMAP_INVALID",
          url: sm.urlPath,
          message: `Sitemap ${sm.name} reportou erro de validação XML.`,
          recommendation: "Regenere o sitemap e verifique caracteres especiais.",
        });
      }
    }

    if (findings.length > 0) {
      await prisma.seoIssue.createMany({
        data: findings.map((f) => ({
          auditId: audit.id,
          severity: f.severity,
          category: f.category,
          url: f.url,
          message: f.message,
          recommendation: f.recommendation,
        })),
      });
    }

    const criticalCount = findings.filter(
      (f) => f.severity === SeoAuditSeverity.CRITICAL
    ).length;
    const highCount = findings.filter(
      (f) => f.severity === SeoAuditSeverity.HIGH
    ).length;
    const mediumCount = findings.filter(
      (f) => f.severity === SeoAuditSeverity.MEDIUM
    ).length;
    const lowCount = findings.filter(
      (f) => f.severity === SeoAuditSeverity.LOW
    ).length;
    const score = computeAuditScore(findings);

    return prisma.seoAudit.update({
      where: { id: audit.id },
      data: {
        status: "COMPLETED",
        pagesScanned: lives.length + creators.length + seoMetaRows.length,
        criticalCount,
        highCount,
        mediumCount,
        lowCount,
        score,
        finishedAt: new Date(),
      },
      include: { issues: true },
    });
  } catch (err) {
    await prisma.seoAudit.update({
      where: { id: audit.id },
      data: { status: "FAILED", finishedAt: new Date() },
    });
    throw err;
  }
}
