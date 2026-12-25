import { SeoLocale } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export interface SeoMarketDefinition {
  code: "pt-BR" | "en-US" | "es-ES" | "es-MX" | "en";
  baseLocale: SeoLocale;
  countryCode: string;
  label: string;
  isEnabled: boolean;
  isDefault: boolean;
}

export const DEFAULT_SEO_MARKETS: readonly SeoMarketDefinition[] = [
  {
    code: "pt-BR",
    baseLocale: SeoLocale.PT_BR,
    countryCode: "BR",
    label: "Brasil (Português)",
    isEnabled: true,
    isDefault: true,
  },
  {
    code: "en-US",
    baseLocale: SeoLocale.EN,
    countryCode: "US",
    label: "Estados Unidos (English)",
    isEnabled: false,
    isDefault: false,
  },
  {
    code: "es-ES",
    baseLocale: SeoLocale.ES,
    countryCode: "ES",
    label: "Espanha (Español)",
    isEnabled: false,
    isDefault: false,
  },
  {
    code: "es-MX",
    baseLocale: SeoLocale.ES,
    countryCode: "MX",
    label: "México (Español)",
    isEnabled: false,
    isDefault: false,
  },
  {
    code: "en",
    baseLocale: SeoLocale.EN,
    countryCode: "INTL",
    label: "Internacional (English)",
    isEnabled: false,
    isDefault: false,
  },
] as const;

export async function listSeoMarkets() {
  const rows = await prisma.seoLocaleConfig
    .findMany({
      orderBy: [{ isDefault: "desc" }, { code: "asc" }],
    })
    .catch(() => []);

  if (rows.length === 0) {
    return DEFAULT_SEO_MARKETS.map((m) => ({
      ...m,
      launchedAt: m.isEnabled ? new Date() : null,
    }));
  }

  return rows;
}

export async function setSeoMarketStatus(params: {
  code: SeoMarketDefinition["code"];
  isEnabled: boolean;
  force?: boolean;
}) {
  const def = DEFAULT_SEO_MARKETS.find((m) => m.code === params.code);
  if (!def) {
    throw new Error("MARKET_NOT_FOUND");
  }

  if (def.isDefault && !params.isEnabled) {
    throw new Error("CANNOT_DISABLE_DEFAULT_MARKET");
  }

  if (params.isEnabled && !def.isDefault && !params.force) {
    const [translatedLives, publishedArticles] = await Promise.all([
      prisma.liveTranslation.count({
        where: { locale: def.baseLocale, isComplete: true },
      }),
      prisma.seoContent.count({
        where: { locale: def.baseLocale, status: "PUBLISHED" },
      }),
    ]);

    if (translatedLives === 0 && publishedArticles === 0) {
      throw new Error("MARKET_TRANSLATION_CONTENT_NOT_READY");
    }
  }

  return prisma.seoLocaleConfig.upsert({
    where: { code: def.code },
    update: {
      isEnabled: params.isEnabled,
      ...(params.isEnabled ? { launchedAt: new Date() } : {}),
    },
    create: {
      code: def.code,
      baseLocale: def.baseLocale,
      countryCode: def.countryCode,
      label: def.label,
      isEnabled: params.isEnabled,
      isDefault: def.isDefault,
      launchedAt: params.isEnabled ? new Date() : null,
    },
  });
}

export async function getInternationalCoverageReport() {
  const locales: SeoLocale[] = [SeoLocale.PT_BR, SeoLocale.EN, SeoLocale.ES];

  const report = await Promise.all(
    locales.map(async (locale) => {
      const [
        liveTranslations,
        categoryTranslations,
        creatorTranslations,
        publishedArticles,
        keywordsCount,
      ] = await Promise.all([
        prisma.liveTranslation
          .count({ where: { locale, isComplete: true } })
          .catch(() => 0),
        prisma.liveCategoryTranslation
          .count({ where: { locale, isComplete: true } })
          .catch(() => 0),
        prisma.creatorTranslation
          .count({ where: { locale, isComplete: true } })
          .catch(() => 0),
        prisma.seoContent
          .count({ where: { locale, status: "PUBLISHED" } })
          .catch(() => 0),
        prisma.seoKeyword.count({ where: { locale } }).catch(() => 0),
      ]);

      return {
        locale,
        liveTranslations,
        categoryTranslations,
        creatorTranslations,
        publishedArticles,
        keywordsCount,
      };
    })
  );

  return report;
}
