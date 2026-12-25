"use client";

import { useCallback, useState } from "react";
import { Radio, RefreshCw, Users } from "lucide-react";
import type { NormalizedExternalLive } from "@/modules/external-lives/service";
import { ExternalHlsPlayer } from "@/components/player/ExternalHlsPlayer";
import { FakeLiveChat } from "@/components/chat/FakeLiveChat";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";

interface LiveExternalHubProps {
  initialLives: NormalizedExternalLive[];
  totalOnline: number;
  source?: string;
  initialCreator?: string;
}

export function LiveExternalHub({
  initialLives,
  totalOnline,
  initialCreator,
}: LiveExternalHubProps) {
  const [lives, setLives] = useState<NormalizedExternalLive[]>(initialLives);
  const [activeId, setActiveId] = useState<string | null>(() => {
    if (initialCreator) {
      const matched = initialLives.find(
        (l) => l.username.toLowerCase() === initialCreator.toLowerCase()
      );
      if (matched) return matched.id;
    }
    return initialLives[0]?.id ?? null;
  });
  const [refreshing, setRefreshing] = useState(false);

  const activeLive =
    lives.find((l) => l.id === activeId) ?? lives[0] ?? null;

  const handleStreamError = useCallback((failedId: string) => {
    setLives((prev) => {
      const remaining = prev.filter((item) => item.id !== failedId);
      setActiveId(remaining[0]?.id ?? null);
      return remaining;
    });
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/external-lives?mode=aggressive&limit=48", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items: NormalizedExternalLive[];
        };
        setLives(data.items);
        setActiveId(data.items[0]?.id ?? null);
      }
    } finally {
      setRefreshing(false);
    }
  }

  if (!activeLive) {
    return (
      <EmptyState
        title="Nenhuma transmissão externa online no momento"
        description="As fontes externas não retornaram streams ativos agora. Clique abaixo para consultar novamente."
        action={
          <Button
            onClick={handleRefresh}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            Atualizar Lives
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Badge tone="featured">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            {totalOnline.toLocaleString("pt-BR")} ao vivo agora
          </Badge>
        </div>

        <Button
          size="sm"
          variant="outline"
          isLoading={refreshing}
          onClick={handleRefresh}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Atualizar sala
        </Button>
      </div>

      {/* Player + Chat ao Vivo Simulado Contextual */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <ExternalHlsPlayer
          key={activeLive.id}
          live={activeLive}
          onStreamError={handleStreamError}
        />

        <FakeLiveChat
          key={activeLive.id}
          creatorName={activeLive.creatorName}
          liveTitle={activeLive.creatorName}
          description={activeLive.description}
          onlineCount={Math.max(120, activeLive.viewersCount)}
        />
      </div>

      {/* Lista de Lives Recomendadas abaixo do Player */}
      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#171421]">
          Transmissões Recomendadas Ao Vivo
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {lives.map((item) => {
            const isCurrent = item.id === activeLive.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`group text-left rounded-2xl transition-transform cursor-pointer ${
                  isCurrent ? "ring-2 ring-[#8B5CF6] ring-offset-2" : ""
                }`}
              >
                <Card interactive className="overflow-hidden">
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F8F7FC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.coverUrl}
                      alt={item.creatorName}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      AO VIVO
                    </span>
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white">
                      <Users className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      {item.viewersCount}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="flex items-center gap-1 font-[family-name:var(--font-poppins)] text-sm font-semibold text-[#171421]">
                      <span className="truncate">{item.creatorName}</span>
                      <VerifiedBadge size="xs" />
                    </p>
                    <p className="truncate text-xs text-[#777386]">
                      {item.description || "Transmissão ao vivo"}
                    </p>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
