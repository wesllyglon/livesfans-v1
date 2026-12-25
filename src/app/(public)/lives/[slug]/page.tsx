import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { LiveStreamPlayer } from "@/components/player/LiveStreamPlayer";
import { LiveChat } from "@/components/chat/LiveChat";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";
import { getEntitySeoMetadata } from "@/modules/seo/service";
import { buildLiveBroadcastJsonLd } from "@/modules/seo/structured-data";

interface LiveWatchPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: LiveWatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [live, customSeo] = await Promise.all([
    prisma.live
      .findUnique({
        where: { slug, status: "PUBLISHED" },
        select: {
          title: true,
          description: true,
          coverImageUrl: true,
        },
      })
      .catch(() => null),
    getEntitySeoMetadata("LIVE", slug, "pt-BR"),
  ]);

  if (!live) {
    return buildSeoMetadata({
      pathname: `/lives/${slug}`,
      locale: "pt-BR",
      title: "Transmissão não encontrada",
      description: "Esta transmissão não está mais disponível no catálogo.",
      robotsIndex: false,
      robotsFollow: false,
    });
  }

  return buildSeoMetadata({
    pathname: `/lives/${slug}`,
    locale: "pt-BR",
    title: customSeo?.seoTitle ?? live.title,
    description:
      customSeo?.metaDescription ?? live.description.slice(0, 160),
    canonicalUrl: customSeo?.canonicalUrl,
    ogTitle: customSeo?.ogTitle ?? live.title,
    ogDescription: customSeo?.ogDescription ?? live.description.slice(0, 160),
    ogImageUrl: customSeo?.ogImageUrl ?? live.coverImageUrl,
    ogImageAlt: customSeo?.imageAltDefault ?? live.title,
    robotsIndex: customSeo?.robotsIndex ?? true,
    robotsFollow: customSeo?.robotsFollow ?? true,
    isAdultContent: customSeo?.isAdultContent ?? true,
  });
}

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  }).format(cents / 100);
}

export default async function LiveWatchPage({ params }: LiveWatchPageProps) {
  const { slug } = await params;

  const live = await prisma.live
    .findUnique({
      where: { slug, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        priceCents: true,
        currency: true,
        coverImageUrl: true,
        publishedAt: true,
        accessDurationHours: true,
        category: { select: { name: true, slug: true } },
      },
    })
    .catch(() => null);

  if (!live) {
    notFound();
  }

  const user = await getCurrentUserSession().catch(() => null);
  const priceFormatted = formatPrice(live.priceCents, live.currency);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <JsonLd
        data={buildLiveBroadcastJsonLd({
          slug: live.slug,
          title: live.title,
          description: live.description,
          coverImageUrl: live.coverImageUrl,
          priceCents: live.priceCents,
          currency: live.currency,
          publishedAt: live.publishedAt,
        })}
      />
      <Breadcrumbs
        className="mb-4"
        items={[
          { name: "Início", path: "/" },
          { name: "Lives", path: "/lives" },
          {
            name: live.category.name,
            path: `/lives?category=${encodeURIComponent(live.category.slug)}`,
          },
          { name: live.title, path: `/lives/${live.slug}` },
        ]}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <LiveStreamPlayer
            liveId={live.id}
            liveSlug={live.slug}
            liveTitle={live.title}
            priceFormatted={priceFormatted}
            userLabel={user?.email ?? undefined}
          />

          <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#EAE7F1] bg-white p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge tone="primary">{live.category.name}</Badge>
                <span className="text-xs text-[#777386]">
                  Validade do acesso: {live.accessDurationHours}h
                </span>
              </div>
              <h1 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#171421] sm:text-2xl">
                {live.title}
              </h1>
              <p className="text-sm leading-relaxed text-[#777386]">
                {live.description}
              </p>
            </div>

            <Link href={`/checkout?live=${encodeURIComponent(live.slug)}`}>
              <Button leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}>
                Assinar ({priceFormatted})
              </Button>
            </Link>
          </div>
        </div>

        <LiveChat
          liveId={live.id}
          liveSlug={live.slug}
          liveTitle={live.title}
          liveDescription={live.description}
        />
      </div>
    </div>
  );
}
