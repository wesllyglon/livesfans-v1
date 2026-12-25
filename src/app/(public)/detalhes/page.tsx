import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Lock, Play, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";

interface DetalhesPageProps {
  searchParams: Promise<{ slug?: string }>;
}

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  }).format(cents / 100);
}

export default async function DetalhesPage({
  searchParams,
}: DetalhesPageProps) {
  const { slug } = await searchParams;
  if (!slug) {
    notFound();
  }

  const live = await prisma.live
    .findUnique({
      where: { slug, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        coverImageUrl: true,
        priceCents: true,
        currency: true,
        accessDurationHours: true,
        isRecurring: true,
        isFeatured: true,
        isNew: true,
        previewEnabled: true,
        previewDurationSeconds: true,
        category: { select: { name: true, slug: true } },
        tags: { select: { tag: { select: { name: true, slug: true } } } },
      },
    })
    .catch(() => null);

  if (!live) {
    notFound();
  }

  const user = await getCurrentUserSession().catch(() => null);

  let hasActiveSubscription = false;
  let hasUsedPreview = false;

  if (user) {
    const [sub, preview] = await Promise.all([
      prisma.liveSubscription
        .findFirst({
          where: {
            userId: user.id,
            liveId: live.id,
            status: "ACTIVE",
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
          select: { id: true },
        })
        .catch(() => null),
      prisma.livePreview
        .findUnique({
          where: { userId_liveId: { userId: user.id, liveId: live.id } },
          select: { id: true, completed: true },
        })
        .catch(() => null),
    ]);

    hasActiveSubscription = Boolean(sub);
    hasUsedPreview = Boolean(preview);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[280px_1fr]">
        <div>
          <Card className="overflow-hidden">
            <div className="relative aspect-[2/3] w-full bg-[#F8F7FC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={live.coverImageUrl}
                alt={live.title}
                className="h-full w-full object-cover"
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/categorias?slug=${encodeURIComponent(live.category.slug)}`}
              >
                <Badge tone="primary">{live.category.name}</Badge>
              </Link>
              {live.isFeatured && <Badge tone="featured">Destaque</Badge>}
              {live.isNew && <Badge tone="new">Novidade</Badge>}
              {hasActiveSubscription && (
                <Badge tone="subscribed">Assinatura Ativa</Badge>
              )}
              {!hasActiveSubscription && hasUsedPreview && (
                <Badge tone="previewUsed">Prévia de 60s já utilizada</Badge>
              )}
            </div>

            <h1 className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-4xl">
              <span>{live.title}</span>
              <VerifiedBadge size="md" />
            </h1>

            <p className="text-base leading-relaxed text-[#777386]">
              {live.description}
            </p>
          </div>

          {live.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {live.tags.map(({ tag }) => (
                <span
                  key={tag.slug}
                  className="rounded-lg border border-[#EAE7F1] bg-[#F8F7FC] px-2.5 py-1 text-xs text-[#777386]"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}

          <Card className="space-y-4 bg-[#F8F7FC] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#777386]">
                  Assinatura Individual
                </p>
                <p className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421]">
                  {formatPrice(live.priceCents, live.currency)}
                </p>
              </div>
              <div className="text-sm text-[#777386]">
                Validade:{" "}
                <strong className="text-[#171421]">
                  {live.accessDurationHours} horas
                </strong>
                {live.isRecurring ? " (recorrente)" : " (acesso único)"}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {hasActiveSubscription ? (
                <Link href={`/lives/${encodeURIComponent(live.slug)}`}>
                  <Button
                    size="lg"
                    className="lf-btn-watch !rounded-full !border-0 px-7 font-bold tracking-wide hover:-translate-y-0.5"
                    leftIcon={
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                        <Play
                          className="ml-0.5 h-3 w-3 fill-white text-white"
                          aria-hidden="true"
                        />
                      </span>
                    }
                  >
                    Assistir Agora
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href={`/checkout?live=${encodeURIComponent(live.slug)}`}>
                    <Button
                      size="lg"
                      leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                    >
                      Assinar Transmissão
                    </Button>
                  </Link>

                  {live.previewEnabled && !hasUsedPreview && (
                    <Link href={`/lives/${encodeURIComponent(live.slug)}`}>
                      <Button
                        variant="secondary"
                        size="lg"
                        leftIcon={<Clock className="h-4 w-4" aria-hidden="true" />}
                      >
                        Ver Prévia Gratuita ({live.previewDurationSeconds}s)
                      </Button>
                    </Link>
                  )}
                </>
              )}
            </div>

            <p className="flex items-center gap-2 text-xs text-[#777386]">
              <ShieldCheck className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
              Acesso exclusivo 18+ protegido por token temporário e controle no
              servidor.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
