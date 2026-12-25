"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Play, Radio, RefreshCw, Sparkles, Users } from "lucide-react";
import type { NormalizedExternalLive } from "@/modules/external-lives/service";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";

interface LandingLiveSweepProps {
  initialLives: NormalizedExternalLive[];
  initialTotalOnline: number;
}

function mergeUniqueLives(
  existing: NormalizedExternalLive[],
  incoming: NormalizedExternalLive[],
  prepend = false
): NormalizedExternalLive[] {
  const seen = new Set(existing.map((l) => l.username.toLowerCase()));
  const fresh = incoming.filter((l) => {
    const key = l.username.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return prepend ? [...fresh, ...existing] : [...existing, ...fresh];
}

export function LandingLiveSweep({
  initialLives,
  initialTotalOnline,
}: LandingLiveSweepProps) {
  const [lives, setLives] = useState<NormalizedExternalLive[]>(initialLives);
  const [totalOnline, setTotalOnline] = useState(initialTotalOnline);
  const [sweeping, setSweeping] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(48);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const runFreshSweep = useCallback(async () => {
    setSweeping(true);
    try {
      const res = await fetch(
        "/api/external-lives?mode=aggressive&limit=48&offset=0",
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        items: NormalizedExternalLive[];
        totalOnline: number;
      };
      if (data.items.length > 0) {
        setLives((prev) => mergeUniqueLives(prev, data.items, true));
        setTotalOnline(data.totalOnline);
      }
    } catch {
      // Mantém os cards atuais
    } finally {
      setSweeping(false);
    }
  }, []);

  const loadMoreLives = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/external-lives?mode=aggressive&limit=48&offset=${offset}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        items: NormalizedExternalLive[];
        totalOnline: number;
      };

      if (data.items.length === 0) {
        // Reinicia offset para continuar trazendo lives novas que acabaram de entrar
        setOffset(0);
      } else {
        setLives((prev) => mergeUniqueLives(prev, data.items, false));
        setTotalOnline((prev) => Math.max(prev, data.totalOnline));
        setOffset((prev) => prev + 48);
        if (offset > 384) {
          setHasMore(false);
        }
      }
    } catch {
      // Silencia falha transitória
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, offset]);

  // Varredura automática a cada 45s para trazer lives novas no topo
  useEffect(() => {
    const interval = setInterval(() => {
      void runFreshSweep();
    }, 45_000);
    return () => clearInterval(interval);
  }, [runFreshSweep]);

  // Carregamento infinito via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loadingMore) {
          void loadMoreLives();
        }
      },
      { rootMargin: "320px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMoreLives, loadingMore]);

  if (lives.length === 0) return null;

  return (
    <section aria-labelledby="section-live-sweep" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="section-live-sweep"
            className="font-[family-name:var(--font-poppins)] text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Ao Vivo Agora
          </h2>
          <Badge tone="featured" className="shadow-sm shadow-[#6D28D9]/25">
            <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
            {totalOnline.toLocaleString("pt-BR")} online
          </Badge>
          <span className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white/90 sm:inline-flex">
            <Sparkles className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
            {lives.length} carregadas
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="secondary"
            isLoading={sweeping}
            onClick={() => void runFreshSweep()}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Varrer Novas Lives
          </Button>
          <Link href="/ao-vivo">
            <Button size="sm" variant="primary">
              Player Ao Vivo
            </Button>
          </Link>
        </div>
      </div>

      {/* Cards mais largos e espaçamento compacto (gap-2.5) de alto impacto */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
        {lives.map((live) => (
          <Link
            key={live.id}
            href={`/ao-vivo?creator=${encodeURIComponent(live.username)}`}
            className="group relative block overflow-hidden rounded-2xl border border-white/15 bg-[#171421] shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-[#00AFF0] hover:shadow-[0_18px_38px_-10px_rgba(0,175,240,0.45)] focus-visible:outline-2 focus-visible:outline-[#00AFF0]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={live.coverUrl}
                alt={live.creatorName}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
              />

              {/* Gradiente dramático para leitura e destaque premium */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171421] via-[#171421]/25 to-black/25 opacity-90 transition-opacity duration-300 group-hover:opacity-100" />

              {/* Selo AO VIVO + Espectadores */}
              <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-red-600/95 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white shadow-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  AO VIVO
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                  <Users className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  {live.viewersCount}
                </span>
              </div>

              {/* Informações no rodapé + Botão circular expansível no canto inferior direito */}
              <div className="absolute inset-x-0 bottom-0 p-3 pr-14">
                <div className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={live.avatarUrl}
                    alt=""
                    loading="lazy"
                    className="h-7 w-7 shrink-0 rounded-full border border-[#A78BFA]/70 object-cover"
                  />
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-1 font-[family-name:var(--font-poppins)] text-sm font-bold text-white">
                      <span className="truncate">{live.creatorName}</span>
                      <VerifiedBadge size="sm" />
                    </h2>
                    <p className="truncate text-[11px] text-white/75">
                      {live.description || "Transmissão ao vivo"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-2.5 right-2.5 z-10">
                <span
                  aria-label="Assista agora"
                  className="lf-btn-watch inline-flex h-9 items-center justify-center gap-0 rounded-full px-2.5 text-xs font-bold tracking-wide text-white transition-all duration-300 group-hover:gap-1.5 group-hover:px-3.5"
                >
                  <Play
                    className="ml-0.5 h-3.5 w-3.5 shrink-0 fill-white text-white"
                    aria-hidden="true"
                  />
                  <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:max-w-[110px] group-hover:opacity-100">
                    Assista agora
                  </span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Sentinela do carregamento infinito */}
      <div ref={sentinelRef} className="flex justify-center py-6">
        {loadingMore ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90">
            <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8]" aria-hidden="true" />
            Buscando mais lives ao vivo...
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="!border-white/20 !bg-white/10 !text-white hover:!border-[#00AFF0] hover:!bg-[#00AFF0]/20"
            onClick={() => void loadMoreLives()}
          >
            Carregar mais transmissões
          </Button>
        )}
      </div>
    </section>
  );
}
