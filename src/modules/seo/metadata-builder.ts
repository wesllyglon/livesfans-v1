import type { Metadata } from "next";
import { CANONICAL_BASE_URL } from "./constants";
import { buildHreflangLanguages } from "./i18n";
import { isPrivateNoindexPath } from "./validator";
import type { BreadcrumbItem, BuildSeoMetadataParams } from "./types";

function normalizeBaseUrl(baseUrl?: string): string {
  const base = (baseUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? CANONICAL_BASE_URL).trim();
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

export function buildCanonicalUrl(pathname: string, baseUrl?: string): string {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (cleanPath === "/") return cleanBase;
  return `${cleanBase}${cleanPath}`;
}

export function resolveAbsoluteAssetUrl(
  url: string | null | undefined,
  baseUrl?: string
): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return buildCanonicalUrl(trimmed, baseUrl);
}

export function buildSeoMetadata(params: BuildSeoMetadataParams): Metadata {
  const baseUrl = normalizeBaseUrl(params.canonicalBaseUrl);
  const canonical = params.canonicalUrl
    ? params.canonicalUrl
    : buildCanonicalUrl(params.pathname, baseUrl);

  const isPrivate = isPrivateNoindexPath(params.pathname);
  const shouldIndex = isPrivate ? false : (params.robotsIndex ?? true);
  const shouldFollow = isPrivate ? false : (params.robotsFollow ?? true);

  const ogTitle = params.ogTitle?.trim() || params.title;
  const ogDescription = params.ogDescription?.trim() || params.description;
  const ogImage = resolveAbsoluteAssetUrl(
    params.ogImageUrl ?? "/images/logo-livesfans.png",
    baseUrl
  );

  const ogLocale =
    params.locale === "en"
      ? "en_US"
      : params.locale === "es"
        ? "es_ES"
        : "pt_BR";

  const languages =
    !isPrivate && params.alternatesByLocale
      ? buildHreflangLanguages(params.alternatesByLocale, baseUrl)
      : undefined;

  return {
    title: params.title,
    description: params.description,
    alternates: isPrivate
      ? undefined
      : {
          canonical,
          ...(languages && Object.keys(languages).length > 0
            ? { languages }
            : {}),
        },
    robots: {
      index: shouldIndex,
      follow: shouldFollow,
      googleBot: {
        index: shouldIndex,
        follow: shouldFollow,
      },
    },
    openGraph: {
      type: params.type ?? "website",
      locale: ogLocale,
      url: canonical,
      siteName: params.siteName ?? "LivesFans",
      title: ogTitle,
      description: ogDescription,
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                alt: params.ogImageAlt ?? ogTitle,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: params.twitterCard ?? "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      ...(params.twitterHandle ? { site: params.twitterHandle } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    ...(params.isAdultContent && !isPrivate
      ? {
          other: {
            rating: "adult",
          },
        }
      : {}),
  };
}

export function buildBreadcrumbJsonLd(
  items: BreadcrumbItem[],
  baseUrl?: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, baseUrl),
    })),
  };
}
