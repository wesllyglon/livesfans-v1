"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { LiveCard } from "@/components/catalog/LiveCard";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Button } from "@/components/ui/Button";
import type { CatalogLiveItem } from "@/modules/lives/catalog-service";
import type { CatalogSort } from "@/modules/lives/catalog-schemas";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface InfiniteCatalogProps {
  initialItems: CatalogLiveItem[];
  initialCursor: string | null;
  initialHasMore: boolean;
  categories: CategoryOption[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: CatalogSort;
  initialFeatured?: boolean;
}

export function InfiniteCatalog({
  initialItems,
  initialCursor,
  initialHasMore,
  categories,
  initialQuery = "",
  initialCategory = "",
  initialSort = "recent",
  initialFeatured = false,
}: InfiniteCatalogProps) {
  const [items, setItems] = useState<CatalogLiveItem[]>(initialItems);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<CatalogSort>(initialSort);
  const [featured, setFeatured] = useState(initialFeatured);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFirstRender = useRef(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Debounce da pesquisa (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  const fetchCatalog = useCallback(
    async (nextCursor?: string | null) => {
      const append = Boolean(nextCursor);
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams();
        if (debouncedQuery) params.set("q", debouncedQuery);
        if (category) params.set("category", category);
        if (featured) params.set("featured", "true");
        params.set("sort", sort);
        params.set("limit", "24");
        if (nextCursor) params.set("cursor", nextCursor);

        const response = await fetch(`/api/lives?${params.toString()}`);
        if (!response.ok) {
          throw new Error("Falha ao buscar catálogo.");
        }

        const data = (await response.json()) as {
          items: CatalogLiveItem[];
          nextCursor: string | null;
          hasMore: boolean;
        };

        setItems((prev) => (append ? [...prev, ...data.items] : data.items));
        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      } catch {
        setError("Não foi possível carregar as transmissões. Tente novamente.");
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [debouncedQuery, category, featured, sort]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchCatalog(null);
  }, [fetchCatalog]);

  // Rolagem infinita via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isLoading || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && cursor) {
          fetchCatalog(cursor);
        }
      },
      { rootMargin: "240px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoading, isLoadingMore, cursor, fetchCatalog]);

  return (
    <div className="space-y-6">
      {/* Barra de Pesquisa, Filtros e Ordenação */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EAE7F1] bg-[#F8F7FC] p-4 lg:flex-row lg:items-center lg:justify-between">
        <search className="flex-1">
          <div className="relative">
            <label htmlFor="catalog-search" className="sr-only">
              Pesquisar transmissões
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777386]"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar por título, categoria ou descrição..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="min-h-11 w-full rounded-xl border border-[#EAE7F1] bg-white pl-10 pr-4 text-sm text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </search>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal
              className="h-4 w-4 text-[#777386]"
              aria-hidden="true"
            />
            <label htmlFor="catalog-category" className="sr-only">
              Filtrar por categoria
            </label>
            <select
              id="catalog-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-11 rounded-xl border border-[#EAE7F1] bg-white px-3 text-sm text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="">Todas as categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <label htmlFor="catalog-sort" className="sr-only">
            Ordenar por
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as CatalogSort)}
            className="min-h-11 rounded-xl border border-[#EAE7F1] bg-white px-3 text-sm text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
          >
            <option value="recent">Mais recentes</option>
            <option value="popular">Mais populares</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
          </select>

          <button
            type="button"
            onClick={() => setFeatured((prev) => !prev)}
            aria-pressed={featured}
            className={`min-h-11 rounded-xl border px-3.5 text-sm font-medium transition-colors cursor-pointer ${
              featured
                ? "border-[#8B5CF6] bg-[#EDE9FE] text-[#6D28D9]"
                : "border-[#EAE7F1] bg-white text-[#777386] hover:text-[#171421]"
            }`}
          >
            Apenas destaques
          </button>
        </div>
      </div>

      {error && (
        <AlertBanner variant="error">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => fetchCatalog(null)}>
              Tentar novamente
            </Button>
          </div>
        </AlertBanner>
      )}

      {isLoading ? (
        <SkeletonGrid count={8} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Nenhuma transmissão encontrada"
          description="Tente ajustar a pesquisa, categoria ou filtros selecionados."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setCategory("");
                setFeatured(false);
                setSort("recent");
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <>
          {/* Grade oficial: 8 desktop grande, 6 médio, 4 tablet, 2 mobile */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {items.map((live) => (
              <LiveCard key={live.id} live={live} />
            ))}
          </div>

          {isLoadingMore && <SkeletonGrid count={8} />}

          <div ref={sentinelRef} className="h-6" aria-hidden="true" />

          {hasMore && !isLoadingMore && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                onClick={() => cursor && fetchCatalog(cursor)}
              >
                Carregar mais transmissões
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
