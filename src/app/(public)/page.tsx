import Link from "next/link";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { prisma } from "@/lib/database/prisma";
import { fetchAggressiveExternalLives } from "@/modules/external-lives/service";
import { LandingLiveSweep } from "@/components/catalog/LandingLiveSweep";

export const dynamic = "force-dynamic";

interface PublicLiveCardData {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string;
  priceCents: number;
  currency: string;
  isFeatured: boolean;
  isNew: boolean;
  category: { name: string; slug: string };
}

async function loadHomepageCatalog(): Promise<{
  featured: PublicLiveCardData[];
  popular: PublicLiveCardData[];
  recent: PublicLiveCardData[];
  categories: Array<{ id: string; name: string; slug: string }>;
}> {
  try {
    const [featured, popular, recent, categories] = await Promise.all([
      prisma.live.findMany({
        where: { status: "PUBLISHED", isFeatured: true },
        orderBy: { publishedAt: "desc" },
        take: 8,
        select: {
          id: true,
          slug: true,
          title: true,
          coverImageUrl: true,
          priceCents: true,
          currency: true,
          isFeatured: true,
          isNew: true,
          category: { select: { name: true, slug: true } },
        },
      }),
      prisma.live.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { subscriptionCount: "desc" },
        take: 8,
        select: {
          id: true,
          slug: true,
          title: true,
          coverImageUrl: true,
          priceCents: true,
          currency: true,
          isFeatured: true,
          isNew: true,
          category: { select: { name: true, slug: true } },
        },
      }),
      prisma.live.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          slug: true,
          title: true,
          coverImageUrl: true,
          priceCents: true,
          currency: true,
          isFeatured: true,
          isNew: true,
          category: { select: { name: true, slug: true } },
        },
      }),
      prisma.liveCategory.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        take: 8,
        select: { id: true, name: true, slug: true },
      }),
    ]);

    return { featured, popular, recent, categories };
  } catch {
    return { featured: [], popular: [], recent: [], categories: [] };
  }
}

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  }).format(cents / 100);
}

function LiveCardGrid({ lives }: { lives: PublicLiveCardData[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
      {lives.map((live) => (
        <Link
          key={live.id}
          href={`/detalhes?slug=${encodeURIComponent(live.slug)}`}
          className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-[#8B5CF6]"
        >
          <Card interactive className="overflow-hidden border-white/15 bg-white/5 text-white">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#171421]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={live.coverImageUrl}
                alt={live.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute left-2 top-2 flex flex-col gap-1">
                {live.isFeatured && <Badge tone="featured">Destaque</Badge>}
                {live.isNew && <Badge tone="new">Novidade</Badge>}
              </div>
            </div>
            <div className="p-3">
              <p className="truncate text-xs font-medium text-[#38BDF8]">
                {live.category.name}
              </p>
              <h3 className="mt-0.5 flex items-center gap-1 font-[family-name:var(--font-poppins)] text-sm font-semibold text-white">
                <span className="truncate">{live.title}</span>
                <VerifiedBadge size="xs" />
              </h3>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">
                  {formatPrice(live.priceCents, live.currency)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#00AFF0]/20 px-2 py-1 text-xs font-semibold text-[#38BDF8] transition-colors group-hover:bg-[#00AFF0] group-hover:text-white">
                  <Play className="h-3 w-3" aria-hidden="true" />
                  Assistir
                </span>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [{ featured, popular, recent, categories }, externalSweep] =
    await Promise.all([
      loadHomepageCatalog(),
      fetchAggressiveExternalLives(48).catch(() => ({
        items: [],
        totalOnline: 0,
        source: "none" as const,
        limit: 48,
        offset: 0,
      })),
    ]);

  const heroBackdropLives = externalSweep.items.slice(0, 14);

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#0B0914] text-white">
      {/* Mesmo fundo atmosférico da página de login */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 75% 55% at 15% 15%, rgba(109, 40, 217, 0.28), transparent 60%)",
            "radial-gradient(ellipse 70% 55% at 85% 85%, rgba(168, 85, 247, 0.22), transparent 60%)",
            "radial-gradient(circle at 50% 45%, rgba(79, 70, 229, 0.14), transparent 65%)",
          ].join(", "),
        }}
      />

      {/* Grade sutil de estúdio/palco */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #A78BFA 1px, transparent 1px), linear-gradient(to bottom, #A78BFA 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1800px] space-y-8 px-3 py-5 sm:px-5 lg:px-6">
        {/* Hero Statement Editorial */}
        <section
          aria-label="Apresentação LivesFans"
          className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent px-6 py-8 text-center shadow-[0_20px_60px_-15px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-10 sm:py-10"
        >
          {/* Carrossel infinito decorativo (não clicável, 30% de opacidade atrás da frase) */}
          {heroBackdropLives.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 select-none overflow-hidden opacity-30 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
            >
              <div className="lf-hero-marquee h-full items-center gap-3 py-3">
                {[...heroBackdropLives, ...heroBackdropLives].map(
                  (live, idx) => (
                    <div
                      key={`${live.id}-${idx}`}
                      className="relative h-full w-32 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-[#171421] sm:w-40"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={live.coverUrl}
                        alt=""
                        loading="eager"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-red-600/90 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white">
                        <span className="h-1 w-1 rounded-full bg-white" />
                        AO VIVO
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Véu sutil para manter leitura cristalina da frase */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0914]/35 via-[#0B0914]/55 to-[#0B0914]/40"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[34rem] -translate-x-1/2 rounded-full bg-[#00AFF0]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00AFF0]/70 to-transparent"
          />

          <div className="relative mx-auto max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00AFF0]/35 bg-[#00AFF0]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#38BDF8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00AFF0] animate-pulse" />
              <span>Entretenimento Ao Vivo • +18</span>
            </div>

            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
              O universo das{" "}
              <span className="bg-gradient-to-r from-[#38BDF8] via-[#00AFF0] to-[#A855F7] bg-clip-text text-transparent">
                lives adultas
              </span>
              , reunido em um só lugar.
            </h1>

            <p className="mx-auto max-w-2xl text-base font-medium leading-relaxed text-white/85 sm:text-lg">
              Descubra, explore e conecte-se a experiências ao vivo sem limites.
            </p>

            <div className="mx-auto flex max-w-2xl items-center justify-center gap-3 pt-1">
              <span
                aria-hidden="true"
                className="hidden h-[1px] flex-1 bg-gradient-to-r from-transparent to-white/20 sm:block"
              />
              <p className="text-xs font-medium tracking-wide text-[#BAE6FD] sm:text-sm">
                O destino definitivo para quem busca o melhor do entretenimento
                adulto ao vivo.
              </p>
              <span
                aria-hidden="true"
                className="hidden h-[1px] flex-1 bg-gradient-to-l from-transparent to-white/20 sm:block"
              />
            </div>
          </div>
        </section>

        {/* Barra rápida de categorias */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categorias?slug=${encodeURIComponent(cat.slug)}`}
                className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-[#00AFF0] hover:bg-[#00AFF0]/20 hover:text-white"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Vitrine Principal: Cards Ao Vivo (8 por fileira) */}
        <LandingLiveSweep
          initialLives={externalSweep.items}
          initialTotalOnline={externalSweep.totalOnline}
        />

        {/* Seções cadastradas no MySQL (exibidas quando houver itens publicados) */}
        {featured.length > 0 && (
          <section aria-labelledby="section-featured" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2
                id="section-featured"
                className="font-[family-name:var(--font-poppins)] text-xl font-bold text-white"
              >
                Lives em Destaque
              </h2>
              <Link
                href="/lives?destaque=true"
                className="text-sm font-semibold text-[#38BDF8] hover:text-[#7DD3FC]"
              >
                Ver todas →
              </Link>
            </div>
            <LiveCardGrid lives={featured} />
          </section>
        )}

        {popular.length > 0 && (
          <section aria-labelledby="section-popular" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2
                id="section-popular"
                className="font-[family-name:var(--font-poppins)] text-xl font-bold text-white"
              >
                Mais Assinadas & Populares
              </h2>
              <Link
                href="/lives?sort=popular"
                className="text-sm font-semibold text-[#38BDF8] hover:text-[#7DD3FC]"
              >
                Ver todas →
              </Link>
            </div>
            <LiveCardGrid lives={popular} />
          </section>
        )}

        {recent.length > 0 && (
          <section aria-labelledby="section-recent" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2
                id="section-recent"
                className="font-[family-name:var(--font-poppins)] text-xl font-bold text-white"
              >
                Novidades Recentes
              </h2>
              <Link
                href="/lives?sort=recent"
                className="text-sm font-semibold text-[#38BDF8] hover:text-[#7DD3FC]"
              >
                Ver todas →
              </Link>
            </div>
            <LiveCardGrid lives={recent} />
          </section>
        )}
      </div>
    </div>
  );
}
