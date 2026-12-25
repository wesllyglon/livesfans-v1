import { SeoLocale } from "@prisma/client";
import type { GlobalSeoSettingsData, SupportedLocale } from "./types";

export const CANONICAL_BASE_URL = "https://livesfans.com";

export const SUPPORTED_LOCALES: readonly SupportedLocale[] = [
  "pt-BR",
  "en",
  "es",
] as const;

export const PRIVATE_NOINDEX_PREFIXES: readonly string[] = [
  "/admin",
  "/checkout",
  "/minha-conta",
  "/minhas-lives",
  "/historico",
  "/configuracoes",
  "/notificacoes",
  "/login",
  "/cadastro",
  "/api",
];

export const DEFAULT_GLOBAL_SEO: Record<SupportedLocale, GlobalSeoSettingsData> =
  {
    "pt-BR": {
      locale: "pt-BR",
      siteName: "LivesFans",
      defaultTitleTemplate: "%s | LivesFans",
      defaultTitle: "LivesFans — Plataforma Premium de Lives por Assinatura",
      defaultDescription:
        "Descubra, experimente 60 segundos gratuitos e assine transmissões ao vivo exclusivas para adultos (18+) com qualidade premium.",
      defaultOgImageUrl: "/images/logo-livesfans.png",
      twitterHandle: "@livesfans",
      canonicalBaseUrl: CANONICAL_BASE_URL,
      robotsDefaultIndex: true,
      robotsDefaultFollow: true,
      adultContentMeta: true,
    },
    en: {
      locale: "en",
      siteName: "LivesFans",
      defaultTitleTemplate: "%s | LivesFans",
      defaultTitle: "LivesFans — Premium Subscription Live Streams Platform",
      defaultDescription:
        "Discover, preview 60 seconds free, and subscribe to exclusive 18+ live broadcasts with premium streaming quality.",
      defaultOgImageUrl: "/images/logo-livesfans.png",
      twitterHandle: "@livesfans",
      canonicalBaseUrl: CANONICAL_BASE_URL,
      robotsDefaultIndex: true,
      robotsDefaultFollow: true,
      adultContentMeta: true,
    },
    es: {
      locale: "es",
      siteName: "LivesFans",
      defaultTitleTemplate: "%s | LivesFans",
      defaultTitle: "LivesFans — Plataforma Premium de Transmisiones en Vivo",
      defaultDescription:
        "Descubre, prueba 60 segundos gratis y suscríbete a transmisiones en vivo exclusivas para adultos (18+) en calidad premium.",
      defaultOgImageUrl: "/images/logo-livesfans.png",
      twitterHandle: "@livesfans",
      canonicalBaseUrl: CANONICAL_BASE_URL,
      robotsDefaultIndex: true,
      robotsDefaultFollow: true,
      adultContentMeta: true,
    },
  };

export function toPrismaLocale(locale: SupportedLocale): SeoLocale {
  switch (locale) {
    case "pt-BR":
      return SeoLocale.PT_BR;
    case "en":
      return SeoLocale.EN;
    case "es":
      return SeoLocale.ES;
  }
}

export function fromPrismaLocale(locale: SeoLocale): SupportedLocale {
  switch (locale) {
    case SeoLocale.PT_BR:
      return "pt-BR";
    case SeoLocale.EN:
      return "en";
    case SeoLocale.ES:
      return "es";
  }
}
