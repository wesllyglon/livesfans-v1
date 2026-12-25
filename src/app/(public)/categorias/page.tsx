import Link from "next/link";
import { Play, Radio, Users } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { InfiniteCatalog } from "@/components/catalog/InfiniteCatalog";
import { queryCatalogLives } from "@/modules/lives/catalog-service";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import {
  LIVE_SUBCATEGORIES,
  findSubcategoryBySlug,
} from "@/modules/external-lives/categories";
import { fetchAggressiveExternalLives } from "@/modules/external-lives/service";

export const dynamic = "force-dynamic";

interface CategoriasPageProps {
  searchParams: Promise<{ slug?: string }>;
}

export default async function CategoriasPage({
  searchParams,
}: CategoriasPageProps) {
  const { slug } = await searchParams;
  const activeSubcategory = slug ? findSubcategoryBySlug(slug) : undefined;
  const user = await getCurrentUserSession().catch(() => null);

  const [dbCategories, externalFiltered, catalog] = await Promise.all([
    prisma.liveCategory
      .findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      })
      .catch(() => []),
    slug
      ? fetchAggressiveExternalLives(48, slug).catch(() => ({
          items: [],
          totalOnline: 0,
          source: "none" as const,
          limit: 48,
          offset: 0,
        }))
      : Promise.resolve(null),
    slug
      ? queryCatalogLives(
          { category: slug, featured: false, sort: "recent", limit: 24 },
          user?.id
        ).catch(() => ({ items: [], nextCursor: null, hasMore: false }))
      : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-3xl">
            {activeSubcategory
              ? `Categoria: ${activeSubcategory.name}`
              : "Categorias"}
          </h1>
          <p className="text-sm text-[#777386]">
            {activeSubcategory
              ? `Transmissões filtradas para ${activeSubcategory.name}.`
              : "Escolha uma subcategoria para filtrar as transmissões ao vivo."}
          </p>
        </div>

        {slug && (
          <Link href="/">
            <Button variant="outline" size="sm">
              Ver todas ao vivo
            </Button>
          </Link>
        )}
      </div>

      {/* Subcategorias em destaque */}
      <div className="flex flex-wrap gap-2">
        {LIVE_SUBCATEGORIES.map((cat) => {
          const isSelected = slug?.toLowerCase() === cat.slug;
          return (
            <Link
              key={cat.slug}
              href={`/categorias?slug=${encodeURIComponent(cat.slug)}`}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-[#00AFF0] bg-[#00AFF0] text-white"
                  : "border-[#EAE7F1] bg-[#F8F7FC] text-[#171421] hover:border-[#8B5CF6] hover:bg-[#EDE9FE] hover:text-[#6D28D9]"
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Resultados filtrados ao vivo */}
      {slug && externalFiltered && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge tone="featured">
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              {externalFiltered.items.length} ao vivo em{" "}
              {activeSubcategory?.name ?? slug}
            </Badge>
          </div>

          {externalFiltered.items.length === 0 ? (
            <EmptyState
              title={`Nenhuma live encontrada para ${activeSubcategory?.name ?? slug} agora`}
              description="Tente outra categoria ou volte para a vitrine inicial com todas as transmissões ao vivo."
              action={
                <Link href="/">
                  <Button>Ver todas ao vivo</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
              {externalFiltered.items.map((live) => (
                <Link
                  key={live.id}
                  href={`/ao-vivo?creator=${encodeURIComponent(live.username)}`}
                  className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-[#8B5CF6]"
                >
                  <Card interactive className="flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F8F7FC]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={live.coverUrl}
                        alt={live.creatorName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                        AO VIVO
                      </span>
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white">
                        <Users className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        {live.viewersCount}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <h3 className="truncate font-[family-name:var(--font-poppins)] text-sm font-semibold text-[#171421]">
                          {live.creatorName}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-[#777386]">
                          {live.description || activeSubcategory?.name || "Ao vivo"}
                        </p>
                      </div>
                      <div className="mt-2.5 flex justify-end">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7FE] px-2.5 py-1 text-xs font-semibold text-[#008CCF] transition-colors group-hover:bg-[#00AFF0] group-hover:text-white">
                          <Play className="h-3 w-3" aria-hidden="true" />
                          Assistir
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Catálogo interno MySQL filtrado quando houver */}
      {slug && catalog && catalog.items.length > 0 && (
        <div className="pt-4">
          <InfiniteCatalog
            initialItems={catalog.items}
            initialCursor={catalog.nextCursor}
            initialHasMore={catalog.hasMore}
            categories={dbCategories}
            initialCategory={slug}
          />
        </div>
      )}
    </div>
  );
}
