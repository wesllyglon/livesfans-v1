import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminChatPage() {
  const [rooms, moderations] = await Promise.all([
    prisma.chatRoom
      .findMany({
        take: 50,
        orderBy: { createdAt: "desc" },
        include: {
          live: { select: { title: true, slug: true } },
          _count: { select: { messages: true, moderations: true } },
        },
      })
      .catch(() => []),
    prisma.chatModeration
      .findMany({
        take: 30,
        orderBy: { createdAt: "desc" },
        include: {
          targetUser: { select: { name: true, email: true } },
          room: { include: { live: { select: { title: true } } } },
        },
      })
      .catch(() => []),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Moderação e Salas de Chat
        </h1>
        <p className="text-sm text-[#777386]">
          Acompanhe salas por transmissão, denúncias, silenciamentos e bloqueios.
        </p>
      </div>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-3 font-semibold text-[#171421]">Salas Ativas</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] text-xs uppercase text-[#777386]">
            <tr>
              <th className="py-2 pr-4">Transmissão</th>
              <th className="py-2 pr-4">Mensagens</th>
              <th className="py-2 pr-4">Ocorrências</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {rooms.map((r) => (
              <tr key={r.id}>
                <td className="py-2.5 pr-4 font-medium">{r.live.title}</td>
                <td className="py-2.5 pr-4">{r._count.messages}</td>
                <td className="py-2.5 pr-4">{r._count.moderations}</td>
                <td className="py-2.5">
                  <Badge tone={r.isEnabled ? "new" : "neutral"}>
                    {r.isEnabled ? "Ativo" : "Desativado"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-3 font-semibold text-[#171421]">
          Denúncias e Ações de Moderação
        </h2>
        <ul className="divide-y divide-[#EAE7F1] text-sm">
          {moderations.map((m) => (
            <li key={m.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-medium">{m.targetUser.name}</span>{" "}
                <span className="text-xs text-[#777386]">
                  ({m.room.live.title}) — {m.reason ?? "Sem motivo"}
                </span>
              </div>
              <Badge tone={m.action === "BAN" ? "previewUsed" : "primary"}>
                {m.action}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
