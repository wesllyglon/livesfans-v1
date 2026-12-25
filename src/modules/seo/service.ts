import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  DEFAULT_GLOBAL_SEO,
  toPrismaLocale,
} from "./constants";
import { validateSeoMetadata } from "./validator";
import type {
  GlobalSeoSettingsData,
  SeoEntityKind,
  SeoMetadataInput,
  SupportedLocale,
} from "./types";

export async function getGlobalSeoSettings(
  locale: SupportedLocale = "pt-BR"
): Promise<GlobalSeoSettingsData> {
  const fallback = DEFAULT_GLOBAL_SEO[locale];
  const record = await prisma.seoGlobalSetting
    .findUnique({
      where: { locale: toPrismaLocale(locale) },
    })
    .catch(() => null);

  if (!record) return fallback;

  return {
    locale,
    siteName: record.siteName,
    defaultTitleTemplate: record.defaultTitleTemplate,
    defaultTitle: record.defaultTitle,
    defaultDescription: record.defaultDescription,
    defaultOgImageUrl: record.defaultOgImageUrl,
    twitterHandle: record.twitterHandle,
    canonicalBaseUrl: record.canonicalBaseUrl,
    robotsDefaultIndex: record.robotsDefaultIndex,
    robotsDefaultFollow: record.robotsDefaultFollow,
    adultContentMeta: record.adultContentMeta,
  };
}

export async function upsertGlobalSeoSettings(
  input: GlobalSeoSettingsData,
  adminUserId?: string
) {
  const prismaLocale = toPrismaLocale(input.locale);
  return prisma.seoGlobalSetting.upsert({
    where: { locale: prismaLocale },
    update: {
      siteName: input.siteName,
      defaultTitleTemplate: input.defaultTitleTemplate,
      defaultTitle: input.defaultTitle,
      defaultDescription: input.defaultDescription,
      defaultOgImageUrl: input.defaultOgImageUrl,
      twitterHandle: input.twitterHandle,
      canonicalBaseUrl: input.canonicalBaseUrl,
      robotsDefaultIndex: input.robotsDefaultIndex,
      robotsDefaultFollow: input.robotsDefaultFollow,
      adultContentMeta: input.adultContentMeta,
      updatedById: adminUserId ?? null,
    },
    create: {
      locale: prismaLocale,
      siteName: input.siteName,
      defaultTitleTemplate: input.defaultTitleTemplate,
      defaultTitle: input.defaultTitle,
      defaultDescription: input.defaultDescription,
      defaultOgImageUrl: input.defaultOgImageUrl,
      twitterHandle: input.twitterHandle,
      canonicalBaseUrl: input.canonicalBaseUrl,
      robotsDefaultIndex: input.robotsDefaultIndex,
      robotsDefaultFollow: input.robotsDefaultFollow,
      adultContentMeta: input.adultContentMeta,
      updatedById: adminUserId ?? null,
    },
  });
}

export async function getEntitySeoMetadata(
  entityType: SeoEntityKind,
  entityKey: string,
  locale: SupportedLocale = "pt-BR"
) {
  return prisma.seoMetadata
    .findUnique({
      where: {
        entityType_entityKey_locale: {
          entityType,
          entityKey,
          locale: toPrismaLocale(locale),
        },
      },
    })
    .catch(() => null);
}

export async function upsertEntitySeoMetadata(
  input: SeoMetadataInput,
  adminUserId?: string
) {
  const prismaLocale = toPrismaLocale(input.locale);

  // Verifica duplicidade de título SEO em outras entidades do mesmo idioma
  const duplicates = await prisma.seoMetadata.findMany({
    where: {
      locale: prismaLocale,
      seoTitle: input.seoTitle.trim(),
      NOT: {
        entityType: input.entityType,
        entityKey: input.entityKey,
      },
    },
    select: { seoTitle: true },
    take: 5,
  });

  const validation = validateSeoMetadata(input, {
    existingTitles: duplicates.map((d) => d.seoTitle),
  });

  if (!validation.valid) {
    const errorMsg = validation.issues
      .filter((i) => i.severity === "ERROR")
      .map((i) => i.message)
      .join(" ");
    throw new Error(`SEO_VALIDATION_FAILED:${errorMsg}`);
  }

  const record = await prisma.seoMetadata.upsert({
    where: {
      entityType_entityKey_locale: {
        entityType: input.entityType,
        entityKey: input.entityKey,
        locale: prismaLocale,
      },
    },
    update: {
      seoTitle: input.seoTitle.trim(),
      metaDescription: input.metaDescription.trim(),
      h1Title: input.h1Title ?? null,
      introText: input.introText ?? null,
      canonicalUrl: input.canonicalUrl ?? null,
      ogTitle: input.ogTitle ?? null,
      ogDescription: input.ogDescription ?? null,
      ogImageUrl: input.ogImageUrl ?? null,
      twitterCard: input.twitterCard ?? "summary_large_image",
      imageAltDefault: input.imageAltDefault ?? null,
      robotsIndex: input.robotsIndex ?? true,
      robotsFollow: input.robotsFollow ?? true,
      isAdultContent: input.isAdultContent ?? true,
      jsonLdExtra: (input.jsonLdExtra ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      updatedById: adminUserId ?? null,
    },
    create: {
      entityType: input.entityType,
      entityKey: input.entityKey,
      locale: prismaLocale,
      seoTitle: input.seoTitle.trim(),
      metaDescription: input.metaDescription.trim(),
      h1Title: input.h1Title ?? null,
      introText: input.introText ?? null,
      canonicalUrl: input.canonicalUrl ?? null,
      ogTitle: input.ogTitle ?? null,
      ogDescription: input.ogDescription ?? null,
      ogImageUrl: input.ogImageUrl ?? null,
      twitterCard: input.twitterCard ?? "summary_large_image",
      imageAltDefault: input.imageAltDefault ?? null,
      robotsIndex: input.robotsIndex ?? true,
      robotsFollow: input.robotsFollow ?? true,
      isAdultContent: input.isAdultContent ?? true,
      jsonLdExtra: (input.jsonLdExtra ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      updatedById: adminUserId ?? null,
    },
  });

  return { record, validation };
}
