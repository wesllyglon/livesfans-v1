import { SeoLocale } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "./constants";
import type { SupportedLocale } from "./types";

export interface ParsedKeywordRow {
  keyword: string;
  locale: SeoLocale;
  market: string;
  clusterGroup: string;
  intent: string;
  priority: string;
  searchVolume: number | null;
  difficulty: number | null;
  notes: string | null;
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function mapCsvLocale(raw: string): SeoLocale | null {
  const normalized = raw.trim().toLowerCase();
  if (normalized === "pt-br") return SeoLocale.PT_BR;
  if (normalized === "en") return SeoLocale.EN;
  if (normalized === "es") return SeoLocale.ES;
  return null;
}

function parseOptionalMetric(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === "a validar") return null;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null;
}

/**
 * Faz o parse de CSV de palavras-chave multilíngues sem presumir nem inventar métricas.
 */
export function parseKeywordsCsv(csvContent: string): ParsedKeywordRow[] {
  const lines = csvContent
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length <= 1) return [];

  const rows: ParsedKeywordRow[] = [];
  const seen = new Set<string>();

  // Pula cabeçalho (linha 0)
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 6) continue;

    const [
      rawKeyword,
      rawLocale,
      market,
      clusterGroup,
      intent,
      priority,
      rawVolume,
      rawDifficulty,
      rawNotes,
    ] = cols;

    const keyword = rawKeyword.trim().slice(0, 191);
    const locale = mapCsvLocale(rawLocale);
    if (!keyword || !locale) continue;

    const dedupeKey = `${locale}:${keyword.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    rows.push({
      keyword,
      locale,
      market: (market || "Global").slice(0, 80),
      clusterGroup: (clusterGroup || "Geral").slice(0, 100),
      intent: (intent || "Informacional").slice(0, 80),
      priority: (priority || "Média").slice(0, 30),
      searchVolume: parseOptionalMetric(rawVolume),
      difficulty: parseOptionalMetric(rawDifficulty),
      notes: rawNotes ? rawNotes.trim() : null,
    });
  }

  return rows;
}

export async function importKeywordsBatch(
  rows: ParsedKeywordRow[],
  chunkSize: number = 250
) {
  let inserted = 0;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const res = await prisma.seoKeyword.createMany({
      data: chunk,
      skipDuplicates: true,
    });
    inserted += res.count;
  }
  return { totalParsed: rows.length, inserted };
}

export async function listKeywords(filters: {
  locale?: SupportedLocale;
  clusterGroup?: string;
  priority?: string;
  q?: string;
  take?: number;
  skip?: number;
}) {
  const where = {
    ...(filters.locale ? { locale: toPrismaLocale(filters.locale) } : {}),
    ...(filters.clusterGroup ? { clusterGroup: filters.clusterGroup } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(filters.q ? { keyword: { contains: filters.q.trim() } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.seoKeyword.findMany({
      where,
      orderBy: [{ priority: "asc" }, { keyword: "asc" }],
      take: Math.min(100, filters.take ?? 50),
      skip: filters.skip ?? 0,
    }),
    prisma.seoKeyword.count({ where }),
  ]);

  return { items, total };
}
