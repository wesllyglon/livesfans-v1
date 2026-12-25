import type { SeoEntityType, SeoLocale } from "@prisma/client";

export type SupportedLocale = "pt-BR" | "en" | "es";

export type SeoEntityKind = "PAGE" | "LIVE" | "CREATOR" | "CATEGORY" | "ARTICLE";

export interface GlobalSeoSettingsData {
  locale: SupportedLocale;
  siteName: string;
  defaultTitleTemplate: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImageUrl: string | null;
  twitterHandle: string | null;
  canonicalBaseUrl: string;
  robotsDefaultIndex: boolean;
  robotsDefaultFollow: boolean;
  adultContentMeta: boolean;
}

export interface SeoMetadataInput {
  entityType: SeoEntityKind;
  entityKey: string;
  locale: SupportedLocale;
  seoTitle: string;
  metaDescription: string;
  h1Title?: string | null;
  introText?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl?: string | null;
  twitterCard?: "summary" | "summary_large_image";
  imageAltDefault?: string | null;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  isAdultContent?: boolean;
  jsonLdExtra?: Record<string, unknown> | null;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface SeoValidationIssue {
  field: string;
  severity: "ERROR" | "WARNING";
  message: string;
}

export interface SeoValidationResult {
  valid: boolean;
  score: number;
  issues: SeoValidationIssue[];
}

export interface BuildSeoMetadataParams {
  pathname: string;
  locale?: SupportedLocale;
  title: string;
  description: string;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl?: string | null;
  ogImageAlt?: string | null;
  twitterCard?: "summary" | "summary_large_image";
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  isAdultContent?: boolean;
  siteName?: string;
  twitterHandle?: string | null;
  canonicalBaseUrl?: string;
  type?: "website" | "article" | "profile";
  alternatesByLocale?: Partial<Record<SupportedLocale, string>>;
}

export type { SeoEntityType, SeoLocale };
