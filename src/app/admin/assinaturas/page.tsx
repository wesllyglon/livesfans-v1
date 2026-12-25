import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminAssinaturasPage() {
  const subs = await prisma.liveSubscription
    .findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { name: true, email: true } },
        live: { select: { title: true } },
      },
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Assinaturas Individuais
        </h1>
        <p className="text-sm text-[#777386]">
          Acompanhe assinaturas ativas, expiradas, recorrentes e canceladas.
        </p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Usuário</th>
              <th className="px-4 py-3">Transmissão</th>
              <th className="px-4 py-3">Validade</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {subs.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium">
                  {s.user.name}{" "}
                  <span className="text-xs text-[#777386]">({s.user.email})</span>
                </td>
                <td className="px-4 py-3">{s.live.title}</td>
                <td className="px-4 py-3 text-xs text-[#777386]">
                  {s.expiresAt
                    ? new Date(s.expiresAt).toLocaleString("pt-BR")
                    : "Contínua"}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={s.status === "ACTIVE" ? "new" : "neutral"}>
                    {s.status}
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
