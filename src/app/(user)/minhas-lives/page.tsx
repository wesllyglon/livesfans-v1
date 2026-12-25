import Link from "next/link";
import { Play } from "lucide-react";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { getUserLibrary } from "@/modules/subscriptions/service";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default async function MinhasLivesPage() {
  const user = await getCurrentUserSession();
  if (!user) return null;

  const library = await getUserLibrary(user.id).catch(() => ({
    activeSubscriptions: [],
    expiredSubscriptions: [],
    previews: [],
    payments: [],
    accessLogs: [],
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Minhas Lives
        </h1>
        <p className="text-sm text-[#777386]">
          Acompanhe seus acessos ativos, assinaturas expiradas e prévias já
          utilizadas.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          Acessos Ativos ({library.activeSubscriptions.length})
        </h2>
        {library.activeSubscriptions.length === 0 ? (
          <EmptyState
            title="Nenhuma assinatura ativa no momento"
            description="Explore o catálogo e assine transmissões individualmente."
            action={
              <Link href="/lives">
                <Button>Explorar Catálogo</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {library.activeSubscriptions.map((sub) => (
              <Card key={sub.id} className="flex flex-col justify-between p-4">
                <div className="space-y-2">
                  <Badge tone="subscribed">Ativa</Badge>
                  <h3 className="font-[family-name:var(--font-poppins)] font-semibold text-[#171421]">
                    {sub.live.title}
                  </h3>
                  <p className="text-xs text-[#777386]">
                    {sub.expiresAt
                      ? `Válida até ${new Date(sub.expiresAt).toLocaleString("pt-BR")}`
                      : "Acesso contínuo"}
                  </p>
                </div>
                <Link
                  href={`/lives/${encodeURIComponent(sub.live.slug)}`}
                  className="mt-4"
                >
                  <Button
                    size="sm"
                    className="w-full"
                    leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
                  >
                    Assistir
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          Acessos Expirados / Cancelados ({library.expiredSubscriptions.length})
        </h2>
        {library.expiredSubscriptions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {library.expiredSubscriptions.map((sub) => (
              <Card key={sub.id} className="p-4 opacity-85">
                <Badge tone="neutral">{sub.status}</Badge>
                <h3 className="mt-2 font-semibold text-[#171421]">
                  {sub.live.title}
                </h3>
                <Link
                  href={`/checkout?live=${encodeURIComponent(sub.live.slug)}`}
                  className="mt-3 inline-block text-xs font-semibold text-[#8B5CF6] hover:text-[#6D28D9]"
                >
                  Renovar assinatura →
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#777386]">
            Nenhuma assinatura expirada registrada.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
          Prévias de 60s Utilizadas ({library.previews.length})
        </h2>
        {library.previews.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {library.previews.map((prev) => (
              <Card key={prev.id} className="p-4">
                <Badge tone="previewUsed">Prévia utilizada</Badge>
                <h3 className="mt-2 font-semibold text-[#171421]">
                  {prev.live.title}
                </h3>
                <Link
                  href={`/detalhes?slug=${encodeURIComponent(prev.live.slug)}`}
                  className="mt-2 inline-block text-xs font-semibold text-[#8B5CF6]"
                >
                  Assinar transmissão →
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#777386]">
            Você ainda não utilizou nenhuma prévia gratuita.
          </p>
        )}
      </section>
    </div>
  );
}
