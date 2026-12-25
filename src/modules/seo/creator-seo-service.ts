import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "./constants";
import type { SupportedLocale } from "./types";

export interface CreatorIndexabilityResult {
  indexable: boolean;
  score: number;
  reasons: string[];
}

/**
 * Avalia elegibilidade de indexação de um perfil de criador:
 * não indexa perfis inativos, sem bio suficiente ou sem transmissões públicas.
 */
export function evaluateCreatorIndexability(params: {
  isActive: boolean;
  bio: string | null | undefined;
  publishedLivesCount: number;
  avatarUrl?: string | null;
}): CreatorIndexabilityResult {
  const reasons: string[] = [];
  let score = 0;

  if (!params.isActive) {
    reasons.push("Perfil de criador inativo.");
    return { indexable: false, score: 0, reasons };
  }

  const bioLength = params.bio?.trim().length ?? 0;
  if (bioLength >= 50) {
    score += 45;
  } else if (bioLength >= 30) {
    score += 30;
  } else {
    reasons.push("Biografia pública insuficiente (mínimo 30 caracteres).");
  }

  if (params.publishedLivesCount > 0) {
    score += 40;
  } else {
    reasons.push("Nenhuma transmissão pública publicada.");
  }

  if (params.avatarUrl?.trim()) {
    score += 15;
  } else {
    reasons.push("Imagem de perfil pública ausente.");
  }

  const indexable = bioLength >= 30 && params.publishedLivesCount > 0;
  return { indexable, score, reasons };
}

export async function getPublicCreatorProfile(
  slug: string,
  locale: SupportedLocale
) {
  const prismaLocale = toPrismaLocale(locale);

  const creator = await prisma.creator
    .findFirst({
      where: {
        isActive: true,
        OR: [
          { slug },
          {
            translations: {
              some: {
                locale: prismaLocale,
                localizedSlug: slug,
              },
            },
          },
        ],
      },
      include: {
        translations: {
          where: { locale: prismaLocale },
          take: 1,
        },
        lives: {
          where: { status: "PUBLISHED" },
          orderBy: { publishedAt: "desc" },
          take: 16,
          select: {
            id: true,
            slug: true,
            title: true,
            coverImageUrl: true,
            priceCents: true,
            currency: true,
            category: { select: { name: true, slug: true } },
          },
        },
      },
    })
    .catch(() => null);

  if (!creator) return null;

  const translation = creator.translations[0];
  const hasCompleteTranslation =
    locale === "pt-BR" || Boolean(translation?.isComplete);

  const displayName =
    translation?.isComplete && translation.name
      ? translation.name
      : creator.name;
  const displayBio =
    translation?.isComplete && translation.bio
      ? translation.bio
      : creator.bio;

  const quality = evaluateCreatorIndexability({
    isActive: creator.isActive,
    bio: displayBio,
    publishedLivesCount: creator.lives.length,
    avatarUrl: creator.avatarUrl,
  });

  return {
    id: creator.id,
    slug: translation?.localizedSlug ?? creator.slug,
    name: displayName,
    bio: displayBio,
    avatarUrl: creator.avatarUrl,
    coverUrl: creator.coverUrl,
    isVerified: creator.isVerified,
    lives: creator.lives,
    hasCompleteTranslation,
    indexable: quality.indexable && hasCompleteTranslation,
    quality,
  };
}

export async function upsertCreatorProfile(params: {
  id?: string;
  name: string;
  slug: string;
  bio?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  isVerified?: boolean;
  isActive?: boolean;
}) {
  const cleanSlug = params.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

  return prisma.creator.upsert({
    where: params.id ? { id: params.id } : { slug: cleanSlug },
    update: {
      name: params.name.trim(),
      slug: cleanSlug,
      bio: params.bio ?? null,
      avatarUrl: params.avatarUrl ?? null,
      coverUrl: params.coverUrl ?? null,
      isVerified: params.isVerified ?? false,
      isActive: params.isActive ?? true,
    },
    create: {
      name: params.name.trim(),
      slug: cleanSlug,
      bio: params.bio ?? null,
      avatarUrl: params.avatarUrl ?? null,
      coverUrl: params.coverUrl ?? null,
      isVerified: params.isVerified ?? false,
      isActive: params.isActive ?? true,
    },
  });
}
