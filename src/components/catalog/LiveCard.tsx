import Link from "next/link";
import { Play, CheckCircle2, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import type { CatalogLiveItem } from "@/modules/lives/catalog-service";

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  }).format(cents / 100);
}

export function LiveCard({ live }: { live: CatalogLiveItem }) {
  return (
    <Link
      href={`/detalhes?slug=${encodeURIComponent(live.slug)}`}
      className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-[#8B5CF6]"
    >
      <Card interactive className="flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F8F7FC]">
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

          <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1">
            {live.userState.hasActiveSubscription ? (
              <Badge tone="subscribed">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Assinada
              </Badge>
            ) : live.userState.hasUsedPreview ? (
              <Badge tone="previewUsed">
                <EyeOff className="h-3 w-3" aria-hidden="true" />
                Prévia usada
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-3">
          <div>
            <p className="truncate text-xs font-medium text-[#8B5CF6]">
              {live.category.name}
            </p>
            <h3 className="mt-0.5 flex items-center gap-1 font-[family-name:var(--font-poppins)] text-sm font-semibold text-[#171421]">
              <span className="line-clamp-2">{live.title}</span>
              <VerifiedBadge size="xs" />
            </h3>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#171421]">
              {formatPrice(live.priceCents, live.currency)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7FE] px-2.5 py-1 text-xs font-semibold text-[#008CCF] transition-colors group-hover:bg-[#00AFF0] group-hover:text-white">
              <Play className="h-3 w-3" aria-hidden="true" />
              Assistir
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
