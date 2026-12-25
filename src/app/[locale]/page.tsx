import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SEO_DICTIONARIES } from "@/modules/seo/dictionaries";
import {
  buildSectionAlternates,
  getLocalizedPath,
  parseUrlLocaleSegment,
} from "@/modules/seo/i18n";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";

export const dynamic = "force-dynamic";

interface LocaleHomeProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: LocaleHomeProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) return {};

  const dict = SEO_DICTIONARIES[locale];
  const alternatesByLocale = buildSectionAlternates("home");

  return buildSeoMetadata({
    pathname: getLocalizedPath(locale, "home"),
    locale,
    title: dict.home.seoTitle,
    description: dict.home.metaDescription,
    isAdultContent: true,
    alternatesByLocale,
  });
}

export default async function LocaleHomePage({ params }: LocaleHomeProps) {
  const { locale: rawLocale } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) notFound();

  const dict = SEO_DICTIONARIES[locale];

  const lives = await prisma.live
    .findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 8,
      select: {
        id: true,
        slug: true,
        title: true,
        coverImageUrl: true,
        priceCents: true,
        currency: true,
        category: { select: { name: true } },
      },
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { name: dict.nav.home, path: getLocalizedPath(locale, "home") },
        ]}
      />

      <section className="rounded-3xl bg-gradient-to-br from-[#171421] via-[#261B47] to-[#4C1D95] p-8 text-white sm:p-12">
        <Badge tone="primary" className="mb-4">
          {dict.home.previewBadge}
        </Badge>
        <h1 className="max-w-3xl font-[family-name:var(--font-poppins)] text-3xl font-bold tracking-tight sm:text-4xl">
          {dict.home.h1}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#EDE9FE] sm:text-base">
          {dict.home.subtitle}
        </p>
        <div className="mt-6">
          <Link
            href={getLocalizedPath(locale, "lives")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>{dict.home.exploreCta}</span>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#171421]">
          {dict.home.featuredHeading}
        </h2>

        {lives.length === 0 ? (
          <Card className="p-6 text-sm text-[#777386]">
            {dict.lives.emptyState}
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lives.map((live) => (
              <Link
                key={live.id}
                href={`/lives/${encodeURIComponent(live.slug)}`}
                className="group block"
              >
                <Card className="overflow-hidden transition-shadow group-hover:shadow-md">
                  <div className="aspect-video w-full overflow-hidden bg-[#171421]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={live.coverImageUrl}
                      alt={live.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8B5CF6]">
                      {live.category.name}
                    </span>
                    <h3 className="line-clamp-1 font-semibold text-[#171421]">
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
