import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminUsuariosPage() {
  const users = await prisma.user
    .findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        isAdultVerified: true,
        createdAt: true,
        _count: {
          select: { subscriptions: true, payments: true, previews: true },
        },
      },
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Gerenciamento de Usuários
        </h1>
        <p className="text-sm text-[#777386]">
          Consulte usuários, assinaturas, prévias, status 18+ e auditoria de
          acesso.
        </p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3">18+</th>
              <th className="px-4 py-3">Assinaturas</th>
              <th className="px-4 py-3">Prévias</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-[#777386]">{u.email}</td>
                <td className="px-4 py-3">
                  <Badge tone={u.isAdultVerified ? "new" : "previewUsed"}>
                    {u.isAdultVerified ? "Sim" : "Pendente"}
                  </Badge>
                </td>
                <td className="px-4 py-3">{u._count.subscriptions}</td>
                <td className="px-4 py-3">{u._count.previews}</td>
                <td className="px-4 py-3">
                  <Badge tone={u.status === "ACTIVE" ? "new" : "neutral"}>
                    {u.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
