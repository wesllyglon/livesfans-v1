import Link from "next/link";
import { ShieldCheck, Library, CreditCard } from "lucide-react";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { getUserLibrary } from "@/modules/subscriptions/service";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default async function MinhaContaPage() {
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
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
              Olá, {user.name ?? "Assinante"}
            </h1>
            <p className="text-sm text-[#777386]">{user.email}</p>
          </div>
          <Badge tone={user.isAdultVerified ? "new" : "previewUsed"}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {user.isAdultVerified
              ? "Maioridade 18+ Verificada"
              : "Verificação 18+ Pendente"}
          </Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-medium text-[#777386]">
            Assinaturas Ativas
          </p>
          <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#8B5CF6]">
            {library.activeSubscriptions.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-[#777386]">
            Prévias Utilizadas
          </p>
          <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421]">
            {library.previews.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-[#777386]">
            Transações Registradas
          </p>
          <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421]">
            {library.payments.length}
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/minhas-lives">
          <Button leftIcon={<Library className="h-4 w-4" aria-hidden="true" />}>
            Ver Biblioteca de Lives
          </Button>
        </Link>
        <Link href="/historico">
          <Button
            variant="outline"
            leftIcon={<CreditCard className="h-4 w-4" aria-hidden="true" />}
          >
            Histórico de Pagamentos
          </Button>
        </Link>
      </div>
    </div>
  );
}
