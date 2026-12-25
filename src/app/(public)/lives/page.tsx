import type { Metadata } from "next";
import { prisma } from "@/lib/database/prisma";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import {
  catalogQuerySchema,
  type CatalogSort,
} from "@/modules/lives/catalog-schemas";
import {
  queryCatalogLives,
  type CatalogPageResult,
} from "@/modules/lives/catalog-service";
import { InfiniteCatalog } from "@/components/catalog/InfiniteCatalog";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";
import { getEntitySeoMetadata } from "@/modules/seo/service";

export async function generateMetadata(): Promise<Metadata> {
  const custom = await getEntitySeoMetadata("PAGE", "lives", "pt-BR");
  return buildSeoMetadata({
    pathname: "/lives",
    locale: "pt-BR",
    title: custom?.seoTitle ?? "Catálogo de Lives ao Vivo (18+)",
    description:
      custom?.metaDescription ??
      "Explore todas as transmissões ao vivo disponíveis no LivesFans com prévia gratuita de 60 segundos.",
    canonicalUrl: custom?.canonicalUrl,
    ogTitle: custom?.ogTitle,
    ogDescription: custom?.ogDescription,
    ogImageUrl: custom?.ogImageUrl,
    ogImageAlt: custom?.imageAltDefault,
    robotsIndex: custom?.robotsIndex ?? true,
    robotsFollow: custom?.robotsFollow ?? true,
    isAdultContent: custom?.isAdultContent ?? true,
  });
}

interface LivesPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
    destaque?: string;
  }>;
}

export default async function LivesPage({ searchParams }: LivesPageProps) {
  const sp = await searchParams;
  const parsed = catalogQuerySchema.safeParse({
    q: sp.q,
    category: sp.category,
    sort: sp.sort,
    featured: sp.destaque === "true" ? "true" : "false",
    limit: 24,
  });

  const queryInput = parsed.success
    ? parsed.data
    : {
        featured: false,
        sort: "recent" as CatalogSort,
        limit: 24,
      };

  const user = await getCurrentUserSession().catch(() => null);

  let catalogData: CatalogPageResult = {
    items: [],
    nextCursor: null,
    hasMore: false,
  };
  let categories: Array<{ id: string; name: string; slug: string }> = [];

  try {
    const [res, cats] = await Promise.all([
      queryCatalogLives(queryInput, user?.id),
      prisma.liveCategory.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);
    catalogData = res;
    categories = cats;
  } catch {
    // Graceful fallback caso banco ainda não esteja conectado
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1.5">
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-3xl">
          Catálogo de Transmissões
        </h1>
        <p className="text-sm text-[#777386]">
          Explore todas as lives disponíveis, use sua prévia gratuita de 60
          segundos ou assine individualmente.
        </p>
      </div>

      <InfiniteCatalog
        initialItems={catalogData.items}
        initialCursor={catalogData.nextCursor}
        initialHasMore={catalogData.hasMore}
        categories={categories}
        initialQuery={sp.q ?? ""}
        initialCategory={sp.category ?? ""}
        initialSort={queryInput.sort}
        initialFeatured={queryInput.featured}
      />
    </div>
  );
}
