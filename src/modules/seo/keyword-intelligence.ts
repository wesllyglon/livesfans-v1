import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "./constants";
import type { SupportedLocale } from "./types";

export interface KeywordOpportunityInput {
  keyword: string;
  intent: string;
  priority: string;
  searchVolume: number | null;
  difficulty: number | null;
  targetPath?: string | null;
}

export interface KeywordOpportunityScore {
  score: number;
  metricsValidated: boolean;
  breakdown: {
    intentScore: number;
    priorityScore: number;
    demandScore: number;
    competitionScore: number;
    mappingBonus: number;
  };
}

/**
 * Calcula pontuação transparente de oportunidade sem inventar métricas:
 * quando volume/dificuldade são null ("A validar"), atribui 0 aos fatores de métrica.
 */
export function scoreKeywordOpportunity(
  input: KeywordOpportunityInput
): KeywordOpportunityScore {
  const intentNorm = input.intent.toLowerCase();
  let intentScore = 10;
  if (intentNorm.includes("transac")) intentScore = 30;
  else if (intentNorm.includes("comerc")) intentScore = 25;
  else if (intentNorm.includes("naveg")) intentScore = 18;
  else if (intentNorm.includes("inform")) intentScore = 15;

  const priorityNorm = input.priority.toLowerCase();
  const priorityScore =
    priorityNorm === "alta" ? 25 : priorityNorm === "média" ? 15 : 8;

  const metricsValidated =
    input.searchVolume !== null || input.difficulty !== null;

  const demandScore =
    input.searchVolume !== null
      ? Math.min(25, Math.round(Math.log10(input.searchVolume + 1) * 6))
      : 0;

  const competitionScore =
    input.difficulty !== null
      ? Math.max(0, Math.round(((100 - Math.min(100, input.difficulty)) / 100) * 15))
      : 0;

  const mappingBonus = input.targetPath?.trim() ? 5 : 0;

  const score = Math.min(
    100,
    intentScore + priorityScore + demandScore + competitionScore + mappingBonus
  );

  return {
    score,
    metricsValidated,
    breakdown: {
      intentScore,
      priorityScore,
      demandScore,
      competitionScore,
      mappingBonus,
    },
  };
}

export interface CannibalizationGroup {
  targetPath: string;
  locale: string;
  keywords: string[];
}

export function detectKeywordCannibalization(
  rows: Array<{ keyword: string; locale: string; targetPath: string | null }>
): CannibalizationGroup[] {
  const byPathAndLocale = new Map<string, string[]>();

  for (const row of rows) {
    if (!row.targetPath?.trim()) continue;
    const key = `${row.locale}::${row.targetPath.trim().toLowerCase()}`;
    const list = byPathAndLocale.get(key) ?? [];
    list.push(row.keyword);
    byPathAndLocale.set(key, list);
  }

  const conflicts: CannibalizationGroup[] = [];
  for (const [key, keywords] of byPathAndLocale.entries()) {
    if (keywords.length > 1) {
      const [locale, targetPath] = key.split("::");
      conflicts.push({ locale, targetPath, keywords });
    }
  }
  return conflicts;
}

export async function mapKeywordToUrl(params: {
  keywordId: string;
  targetPath: string;
  groupId?: string | null;
}) {
  const cleanPath = params.targetPath.trim().startsWith("/")
    ? params.targetPath.trim()
    : `/${params.targetPath.trim()}`;

  return prisma.seoKeyword.update({
    where: { id: params.keywordId },
    data: {
      targetPath: cleanPath,
      ...(params.groupId !== undefined ? { groupId: params.groupId } : {}),
    },
  });
}

export async function upsertKeywordGroup(params: {
  name: string;
  slug: string;
  locale: SupportedLocale;
  description?: string | null;
  priority?: string;
}) {
  const prismaLocale = toPrismaLocale(params.locale);
  const cleanSlug = params.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");

  return prisma.seoKeywordGroup.upsert({
    where: {
      slug_locale: {
        slug: cleanSlug,
        locale: prismaLocale,
      },
    },
    update: {
      name: params.name.trim(),
      description: params.description ?? null,
      priority: params.priority ?? "Média",
    },
    create: {
      name: params.name.trim(),
      slug: cleanSlug,
      locale: prismaLocale,
      description: params.description ?? null,
      priority: params.priority ?? "Média",
    },
  });
}

export async function recordKeywordHistorySnapshot(params: {
  keywordId: string;
  position?: number | null;
  impressions?: number;
  clicks?: number;
  ctr?: number | null;
  searchVolume?: number | null;
}) {
  return prisma.seoKeywordHistory.create({
    data: {
      keywordId: params.keywordId,
      position: params.position ?? null,
      impressions: params.impressions ?? 0,
      clicks: params.clicks ?? 0,
      ctr: params.ctr ?? null,
      searchVolume: params.searchVolume ?? null,
    },
  });
}

export async function getKeywordCannibalizationReport(locale?: SupportedLocale) {
  const mapped = await prisma.seoKeyword
    .findMany({
      where: {
        targetPath: { not: null },
        ...(locale ? { locale: toPrismaLocale(locale) } : {}),
      },
      select: { keyword: true, locale: true, targetPath: true },
      take: 2000,
    })
    .catch(() => []);

  return detectKeywordCannibalization(mapped);
}
