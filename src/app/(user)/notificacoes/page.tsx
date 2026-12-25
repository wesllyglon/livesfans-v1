import Link from "next/link";
import { Bell } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

export default async function NotificacoesPage() {
  const user = await getCurrentUserSession();
  if (!user) return null;

  const notifications = await prisma.notification
    .findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Notificações
        </h1>
        <p className="text-sm text-[#777386]">
          Atualizações sobre suas assinaturas, pagamentos e segurança.
        </p>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="Nenhuma notificação"
          description="Você receberá alertas aqui quando suas assinaturas forem confirmadas."
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-[#171421]">{n.title}</h2>
                  <p className="mt-1 text-sm text-[#777386]">{n.message}</p>
                  {n.linkUrl && (
                    <Link
                      href={n.linkUrl}
                      className="mt-2 inline-block text-xs font-semibold text-[#8B5CF6]"
                    >
                      Acessar →
                    </Link>
                  )}
                </div>
                <span className="text-xs text-[#777386]">
                  {new Date(n.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
