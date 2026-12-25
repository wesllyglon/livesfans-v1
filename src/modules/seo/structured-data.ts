import { CANONICAL_BASE_URL } from "./constants";
import { buildCanonicalUrl, resolveAbsoluteAssetUrl } from "./metadata-builder";

export function buildOrganizationJsonLd(baseUrl: string = CANONICAL_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "LivesFans",
    url: cleanBase,
    logo: `${cleanBase}/images/logo-livesfans.png`,
  };
}

export function buildWebsiteJsonLd(baseUrl: string = CANONICAL_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "LivesFans",
    url: cleanBase,
    potentialAction: {
      "@type": "SearchAction",
      target: `${cleanBase}/lives?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildLiveBroadcastJsonLd(params: {
  slug: string;
  title: string;
  description: string;
  coverImageUrl?: string | null;
  priceCents: number;
  currency: string;
  publishedAt?: Date | null;
  baseUrl?: string;
}) {
  const base = params.baseUrl ?? CANONICAL_BASE_URL;
  const pageUrl = buildCanonicalUrl(`/lives/${params.slug}`, base);
  const imageUrl = resolveAbsoluteAssetUrl(params.coverImageUrl, base);

  return {
    "@context": "https://schema.org",
    "@type": "BroadcastEvent",
    name: params.title,
    description: params.description,
    url: pageUrl,
    isLiveBroadcast: true,
    isFamilyFriendly: false,
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(params.publishedAt
      ? { startDate: params.publishedAt.toISOString() }
      : {}),
    offers: {
      "@type": "Offer",
      price: (params.priceCents / 100).toFixed(2),
      priceCurrency: params.currency || "BRL",
      url: pageUrl,
      availability: "https://schema.org/InStock",
    },
  };
}

export function buildCreatorProfileJsonLd(params: {
  name: string;
  slug: string;
  bio?: string | null;
  avatarUrl?: string | null;
  localePathPrefix?: string;
  baseUrl?: string;
}) {
  const base = params.baseUrl ?? CANONICAL_BASE_URL;
  const prefix = params.localePathPrefix ?? "/pt-br/criadores";
  const profileUrl = buildCanonicalUrl(`${prefix}/${params.slug}`, base);
  const image = resolveAbsoluteAssetUrl(params.avatarUrl, base);

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: params.name,
      url: profileUrl,
      ...(params.bio ? { description: params.bio } : {}),
      ...(image ? { image } : {}),
    },
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  coverImageUrl?: string | null;
  publishedAt?: Date | null;
  updatedAt?: Date | null;
  baseUrl?: string;
}) {
  const base = params.baseUrl ?? CANONICAL_BASE_URL;
  const url = buildCanonicalUrl(params.path, base);
  const image = resolveAbsoluteAssetUrl(params.coverImageUrl, base);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    mainEntityOfPage: url,
    ...(image ? { image } : {}),
    ...(params.publishedAt
      ? { datePublished: params.publishedAt.toISOString() }
      : {}),
    ...(params.updatedAt
      ? { dateModified: params.updatedAt.toISOString() }
      : {}),
    publisher: {
      "@type": "Organization",
      name: "LivesFans",
    },
  };
}
