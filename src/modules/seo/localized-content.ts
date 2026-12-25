import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "./constants";
import type { SupportedLocale } from "./types";

export interface LocalizedLiveSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  hasCompleteTranslation: boolean;
  shouldIndex: boolean;
}

/**
 * Resolve conteúdo traduzido de uma live com fallback controlado:
 * nunca gera traduções automáticas superficiais nem indexa páginas sem tradução suficiente.
 */
export async function resolveLiveLocalizedContent(
  liveId: string,
  locale: SupportedLocale
): Promise<LocalizedLiveSummary | null> {
  const live = await prisma.live
    .findUnique({
      where: { id: liveId, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        translations: {
          where: { locale: toPrismaLocale(locale) },
          take: 1,
        },
      },
    })
    .catch(() => null);

  if (!live) return null;

  const translation = live.translations[0];
  if (translation && translation.isComplete) {
    return {
      id: live.id,
      slug: translation.localizedSlug,
      title: translation.title,
      description: translation.description,
      hasCompleteTranslation: true,
      shouldIndex: true,
    };
  }

  // Fallback controlado: em pt-BR (idioma nativo), a live base é indexável;
  // em en/es sem tradução completa, evita indexação superficial (noindex).
  const isNative = locale === "pt-BR";
  return {
    id: live.id,
    slug: live.slug,
    title: live.title,
    description: live.description,
    hasCompleteTranslation: isNative,
    shouldIndex: isNative,
  };
}
