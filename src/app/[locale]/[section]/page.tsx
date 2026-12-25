import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { SEO_DICTIONARIES } from "@/modules/seo/dictionaries";
import {
  buildSectionAlternates,
  getLocalizedPath,
  parseUrlLocaleSegment,
  resolveSectionBySlug,
} from "@/modules/seo/i18n";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";

export const dynamic = "force-dynamic";

interface LocalizedSectionProps {
  params: Promise<{ locale: string; section: string }>;
}

export async function generateMetadata({
  params,
}: LocalizedSectionProps): Promise<Metadata> {
  const { locale: rawLocale, section: rawSection } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) return {};

  const section = resolveSectionBySlug(locale, rawSection);
  if (!section) return {};

  if (section === "blog") {
    return buildSeoMetadata({
      pathname: getLocalizedPath(locale, "blog"),
      locale,
      title: `Blog & Guias — LivesFans`,
      description:
        "Artigos editoriais, novidades e guias oficiais sobre transmissões ao vivo no LivesFans.",
      isAdultContent: true,
      alternatesByLocale: buildSectionAlternates("blog"),
    });
  }

  const dict = SEO_DICTIONARIES[locale];
  const copy = dict[section];

  return buildSeoMetadata({
    pathname: getLocalizedPath(locale, section),
    locale,
    title: copy.seoTitle,
    description: copy.metaDescription,
    isAdultContent: true,
    alternatesByLocale: buildSectionAlternates(section),
  });
}

export default async function LocalizedSectionPage({
  params,
}: LocalizedSectionProps) {
  const { locale: rawLocale, section: rawSection } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) notFound();

  const section = resolveSectionBySlug(locale, rawSection);
  if (!section) notFound();

  const dict = SEO_DICTIONARIES[locale];
  if (section === "blog") {
    const articles = await prisma.seoContent
      .findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 24,
        select: { id: true, slug: true, title: true, excerpt: true },
      })
      .catch(() => []);

    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { name: dict.nav.home, path: getLocalizedPath(locale, "home") },
            { name: "Blog", path: getLocalizedPath(locale, "blog") },
          ]}
        />
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-3xl">
          Blog LivesFans
        </h1>
        {articles.length === 0 ? (
          <Card className="p-6 text-sm text-[#777386]">
            Nenhum artigo publicado neste idioma no momento.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((art) => (
              <Link
                key={art.id}
                href={getLocalizedPath(locale, "blog", art.slug)}
              >
                <Card className="p-5 transition-shadow hover:shadow-md">
                  <h2 className="font-semibold text-[#171421]">{art.title}</h2>
                  {art.excerpt && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#777386]">
                      {art.excerpt}
                    </p>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  const copy = dict[section];

  const [lives, categories, creators] = await Promise.all([
    section === "lives"
      ? prisma.live
          .findMany({
            where: { status: "PUBLISHED" },
            orderBy: { publishedAt: "desc" },
            take: 24,
            select: {
              id: true,
              slug: true,
              title: true,
              coverImageUrl: true,
              category: { select: { name: true } },
            },
          })
          .catch(() => [])
      : Promise.resolve([]),
    section === "categories"
      ? prisma.liveCategory
          .findMany({
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            select: { id: true, name: true, slug: true, description: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
    section === "creators"
      ? prisma.creator
          .findMany({
            where: { isActive: true },
            orderBy: { name: "asc" },
            take: 24,
            select: { id: true, name: true, slug: true, bio: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: dict.nav.home, path: getLocalizedPath(locale, "home") },
          { name: copy.h1, path: getLocalizedPath(locale, section) },
        ]}
      />

      <header className="space-y-2">
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-3xl">
          {copy.h1}
        </h1>
        <p className="text-sm text-[#777386]">{copy.subtitle}</p>
      </header>

      {section === "lives" &&
        (lives.length === 0 ? (
          <Card className="p-6 text-sm text-[#777386]">{copy.emptyState}</Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lives.map((live) => (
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
                    <p className="text-xs font-semibold text-[#8B5CF6]">
                      {live.category.name}
                    </p>
                    <h2 className="mt-1 line-clamp-1 font-semibold text-[#171421]">
                      {live.title}
                    </h2>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ))}

      {section === "categories" &&
        (categories.length === 0 ? (
          <Card className="p-6 text-sm text-[#777386]">{copy.emptyState}</Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/lives?category=${encodeURIComponent(cat.slug)}`}
              >
                <Card className="p-5 transition-shadow hover:shadow-md">
                  <h2 className="font-semibold text-[#171421]">{cat.name}</h2>
                  {cat.description && (
                    <p className="mt-1 text-xs text-[#777386]">
                      {cat.description}
                    </p>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        ))}

      {section === "creators" &&
        (creators.length === 0 ? (
          <Card className="p-6 text-sm text-[#777386]">{copy.emptyState}</Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => (
              <Card key={creator.id} className="p-5">
                <h2 className="font-semibold text-[#171421]">{creator.name}</h2>
                {creator.bio && (
                  <p className="mt-1 line-clamp-2 text-xs text-[#777386]">
                    {creator.bio}
                  </p>
                )}
              </Card>
            ))}
          </div>
        ))}
    </div>
  );
}
