import { CANONICAL_BASE_URL, SUPPORTED_LOCALES } from "./constants";
import type { SupportedLocale } from "./types";

export type UrlLocaleSegment = "pt-br" | "en" | "es";

export type LocalizedSectionKey =
  | "home"
  | "lives"
  | "categories"
  | "creators"
  | "blog";

export const URL_LOCALE_MAP: Record<UrlLocaleSegment, SupportedLocale> = {
  "pt-br": "pt-BR",
  en: "en",
  es: "es",
};

export const LOCALE_TO_URL_SEGMENT: Record<SupportedLocale, UrlLocaleSegment> = {
  "pt-BR": "pt-br",
  en: "en",
  es: "es",
};

export const LOCALIZED_SECTION_SLUGS: Record<
  Exclude<LocalizedSectionKey, "home">,
  Record<SupportedLocale, string>
> = {
  lives: {
    "pt-BR": "lives",
    en: "lives",
    es: "en-vivo",
  },
  categories: {
    "pt-BR": "categorias",
    en: "categories",
    es: "categorias",
  },
  creators: {
    "pt-BR": "criadores",
    en: "creators",
    es: "creadores",
  },
  blog: {
    "pt-BR": "blog",
    en: "blog",
    es: "blog",
  },
};

export function parseUrlLocaleSegment(
  segment: string
): SupportedLocale | null {
  const normalized = segment.trim().toLowerCase() as UrlLocaleSegment;
  return URL_LOCALE_MAP[normalized] ?? null;
}

export function toUrlLocaleSegment(locale: SupportedLocale): UrlLocaleSegment {
  return LOCALE_TO_URL_SEGMENT[locale];
}

export function resolveSectionBySlug(
  locale: SupportedLocale,
  segment: string
): Exclude<LocalizedSectionKey, "home"> | null {
  const normalized = segment.trim().toLowerCase();
  for (const [section, map] of Object.entries(LOCALIZED_SECTION_SLUGS) as Array<
    [Exclude<LocalizedSectionKey, "home">, Record<SupportedLocale, string>]
  >) {
    if (map[locale] === normalized) {
      return section;
    }
  }
  return null;
}

export function getLocalizedPath(
  locale: SupportedLocale,
  section: LocalizedSectionKey,
  slug?: string
): string {
  const prefix = `/${toUrlLocaleSegment(locale)}`;
  if (section === "home") return prefix;
  const sectionSlug = LOCALIZED_SECTION_SLUGS[section][locale];
  if (!slug) return `${prefix}/${sectionSlug}`;
  return `${prefix}/${sectionSlug}/${encodeURIComponent(slug)}`;
}

export function buildSectionAlternates(
  section: LocalizedSectionKey,
  slugByLocale?: Partial<Record<SupportedLocale, string>>
): Partial<Record<SupportedLocale, string>> {
  const result: Partial<Record<SupportedLocale, string>> = {};
  for (const locale of SUPPORTED_LOCALES) {
    if (slugByLocale) {
      const slug = slugByLocale[locale];
      if (!slug) continue;
      result[locale] = getLocalizedPath(locale, section, slug);
    } else {
      result[locale] = getLocalizedPath(locale, section);
    }
  }
  return result;
}

export function validateHreflangEquivalence(
  currentLocale: SupportedLocale,
  alternatesByLocale: Partial<Record<SupportedLocale, string>>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!alternatesByLocale[currentLocale]) {
    errors.push(
      `Auto-referência hreflang ausente para o idioma atual (${currentLocale}).`
    );
  }

  const entries = Object.entries(alternatesByLocale);
  if (entries.length === 0) {
    errors.push("Nenhuma versão equivalente configurada para hreflang.");
  }

  for (const [loc, path] of entries) {
    if (!path || !path.startsWith("/")) {
      errors.push(`Caminho inválido para hreflang (${loc}): "${path}".`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function buildHreflangLanguages(
  alternatesByLocale: Partial<Record<SupportedLocale, string>>,
  baseUrl: string = CANONICAL_BASE_URL
): Record<string, string> {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const languages: Record<string, string> = {};

  for (const locale of SUPPORTED_LOCALES) {
    const path = alternatesByLocale[locale];
    if (path) {
      languages[locale] = `${cleanBase}${path}`;
    }
  }

  const defaultPath =
    alternatesByLocale["pt-BR"] ??
    alternatesByLocale.en ??
    alternatesByLocale.es;

  if (defaultPath) {
    languages["x-default"] = `${cleanBase}${defaultPath}`;
  }

  return languages;
}
