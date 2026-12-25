import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { toPrismaLocale } from "@/modules/seo/constants";
import { getPublicCreatorProfile } from "@/modules/seo/creator-seo-service";
import { SEO_DICTIONARIES } from "@/modules/seo/dictionaries";
import {
  getLocalizedPath,
  parseUrlLocaleSegment,
  resolveSectionBySlug,
} from "@/modules/seo/i18n";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";
import { getEntitySeoMetadata } from "@/modules/seo/service";
import {
  buildArticleJsonLd,
  buildCreatorProfileJsonLd,
} from "@/modules/seo/structured-data";

export const dynamic = "force-dynamic";

interface LocalizedEntityPageProps {
  params: Promise<{ locale: string; section: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: LocalizedEntityPageProps): Promise<Metadata> {
  const { locale: rawLocale, section: rawSection, slug } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) return {};

  const section = resolveSectionBySlug(locale, rawSection);
  if (!section) return {};

  if (section === "creators") {
    const [creator, customSeo] = await Promise.all([
      getPublicCreatorProfile(slug, locale),
      getEntitySeoMetadata("CREATOR", slug, locale),
    ]);

    if (!creator) {
      return buildSeoMetadata({
        pathname: getLocalizedPath(locale, "creators", slug),
        locale,
        title: "Criador não encontrado",
        description: "Perfil não disponível.",
        robotsIndex: false,
        robotsFollow: false,
      });
    }

    const fallbackDesc =
      creator.bio?.slice(0, 155) ??
      `${creator.name} — Perfil oficial e transmissões ao vivo no LivesFans.`;

    return buildSeoMetadata({
      pathname: getLocalizedPath(locale, "creators", creator.slug),
      locale,
      title: customSeo?.seoTitle ?? `${creator.name} — Lives ao Vivo`,
      description: customSeo?.metaDescription ?? fallbackDesc,
      ogImageUrl: customSeo?.ogImageUrl ?? creator.avatarUrl,
      ogImageAlt: customSeo?.imageAltDefault ?? creator.name,
      robotsIndex: creator.indexable && (customSeo?.robotsIndex ?? true),
      robotsFollow: customSeo?.robotsFollow ?? true,
      isAdultContent: true,
      type: "profile",
    });
  }

  if (section === "blog") {
    const article = await prisma.seoContent
      .findUnique({
        where: {
          slug_locale: {
            slug,
            locale: toPrismaLocale(locale),
          },
        },
      })
      .catch(() => null);

    if (!article || article.status !== "PUBLISHED") {
      return buildSeoMetadata({
        pathname: getLocalizedPath(locale, "blog", slug),
        locale,
        title: "Artigo não encontrado",
        description: "Conteúdo editorial não disponível.",
        robotsIndex: false,
        robotsFollow: false,
      });
    }

    return buildSeoMetadata({
      pathname: getLocalizedPath(locale, "blog", article.slug),
      locale,
      title: article.seoTitle,
      description: article.metaDescription,
      ogImageUrl: article.coverImageUrl,
      ogImageAlt: article.coverImageAlt ?? article.title,
      isAdultContent: article.isAdultContent,
      type: "article",
    });
  }

  return {};
}

export default async function LocalizedEntityPage({
  params,
}: LocalizedEntityPageProps) {
  const { locale: rawLocale, section: rawSection, slug } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) notFound();

  const section = resolveSectionBySlug(locale, rawSection);
  if (!section) notFound();

  const dict = SEO_DICTIONARIES[locale];

  if (section === "creators") {
    const creator = await getPublicCreatorProfile(slug, locale);
    if (!creator) notFound();

    const profilePath = getLocalizedPath(locale, "creators", creator.slug);

    return (
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={buildCreatorProfileJsonLd({
            name: creator.name,
            slug: creator.slug,
            bio: creator.bio,
            avatarUrl: creator.avatarUrl,
            localePathPrefix: getLocalizedPath(locale, "creators"),
          })}
        />

        <Breadcrumbs
          items={[
            { name: dict.nav.home, path: getLocalizedPath(locale, "home") },
            {
              name: dict.nav.creators,
              path: getLocalizedPath(locale, "creators"),
            },
            { name: creator.name, path: profilePath },
          ]}
        />

        <Card className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {creator.avatarUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={creator.avatarUrl}
                alt={creator.name}
                className="h-24 w-24 rounded-2xl object-cover"
              />
            )}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-3xl">
                  {creator.name}
                </h1>
                {creator.isVerified && <VerifiedBadge />}
              </div>
              {creator.bio && (
                <p className="max-w-2xl text-sm text-[#777386]">
                  {creator.bio}
                </p>
              )}
              {!creator.indexable && (
                <Badge tone="neutral">
                  Perfil em preparação para indexação
                </Badge>
              )}
            </div>
          </div>
        </Card>

        <section className="space-y-4">
          <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#171421]">
            {dict.nav.lives}
          </h2>
          {creator.lives.length === 0 ? (
            <Card className="p-6 text-sm text-[#777386]">
              {dict.lives.emptyState}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {creator.lives.map((live) => (
                <Link
                  key={live.id}
                  href={`/lives/${encodeURIComponent(live.slug)}`}
                >
                  <Card className="overflow-hidden transition-shadow hover:shadow-md">
                    <div className="aspect-video w-full bg-[#171421]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={live.coverImageUrl}
                        alt={live.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-xs font-semibold text-[#8B5CF6]">
                        {live.category.name}
                      </span>
                      <h3 className="mt-1 line-clamp-1 font-semibold text-[#171421]">
                        {live.title}
                      </h3>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (section === "blog") {
    const article = await prisma.seoContent
      .findUnique({
        where: {
          slug_locale: {
            slug,
            locale: toPrismaLocale(locale),
          },
        },
      })
      .catch(() => null);

    if (!article || article.status !== "PUBLISHED") {
      notFound();
    }

    const articlePath = getLocalizedPath(locale, "blog", article.slug);

    return (
      <article className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={buildArticleJsonLd({
            title: article.title,
            description: article.metaDescription,
            path: articlePath,
            coverImageUrl: article.coverImageUrl,
            publishedAt: article.publishedAt,
            updatedAt: article.updatedAt,
          })}
        />

        <Breadcrumbs
          items={[
            { name: dict.nav.home, path: getLocalizedPath(locale, "home") },
            { name: "Blog", path: getLocalizedPath(locale, "blog") },
            { name: article.title, path: articlePath },
          ]}
        />

        <header className="space-y-3">
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421]">
            {article.h1Title}
          </h1>
          {article.excerpt && (
            <p className="text-base text-[#777386]">{article.excerpt}</p>
          )}
        </header>

        <div className="prose max-w-none whitespace-pre-line text-sm leading-7 text-[#171421]">
          {article.bodyMarkdown}
        </div>
      </article>
    );
  }

  notFound();
}
