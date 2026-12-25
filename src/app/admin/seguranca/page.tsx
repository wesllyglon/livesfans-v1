import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminSegurancaPage() {
  const [events, auditLogs] = await Promise.all([
    prisma.securityEvent
      .findMany({
        orderBy: { createdAt: "desc" },
        take: 40,
        include: { user: { select: { email: true } } },
      })
      .catch(() => []),
    prisma.adminAuditLog
      .findMany({
        orderBy: { createdAt: "desc" },
        take: 40,
        include: { admin: { include: { user: { select: { email: true } } } } },
      })
      .catch(() => []),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          LivesFans Shield — Segurança & Auditoria
        </h1>
        <p className="text-sm text-[#777386]">
          Monitoramento de eventos de segurança, proteção anti-SSRF/CSRF/XSS e
          trilha de auditoria administrativa.
        </p>
      </div>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-3 font-semibold text-[#171421]">
          Eventos de Segurança Recentes
        </h2>
        {events.length === 0 ? (
          <p className="text-sm text-[#777386]">
            Nenhum evento de segurança registrado.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EAE7F1] text-xs uppercase text-[#777386]">
              <tr>
                <th className="py-2 pr-4">Tipo</th>
                <th className="py-2 pr-4">Severidade</th>
                <th className="py-2 pr-4">Usuário</th>
                <th className="py-2 pr-4">IP</th>
                <th className="py-2">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7F1]">
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2.5 pr-4 font-medium">{ev.type}</td>
                  <td className="py-2.5 pr-4">
                    <Badge
                      tone={
                        ev.severity === "HIGH" || ev.severity === "CRITICAL"
                          ? "previewUsed"
                          : "neutral"
                      }
                    >
                      {ev.severity}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-4 text-[#777386]">
                    {ev.user?.email ?? "Anônimo"}
                  </td>
                  <td className="py-2.5 pr-4 text-xs">{ev.ipAddress ?? "-"}</td>
                  <td className="py-2.5 text-xs text-[#777386]">
                    {new Date(ev.createdAt).toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-3 font-semibold text-[#171421]">
          Auditoria Administrativa (Imutável)
        </h2>
        {auditLogs.length === 0 ? (
          <p className="text-sm text-[#777386]">
            Nenhum registro de auditoria ainda.
          </p>
        ) : (
          <ul className="divide-y divide-[#EAE7F1] text-sm">
            {auditLogs.map((log) => (
              <li key={log.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-semibold text-[#6D28D9]">
                    {log.action}
                  </span>{" "}
                  <span className="text-xs text-[#777386]">
                    por {log.admin.user.email} em {log.targetType}
                    {log.targetId ? ` (${log.targetId})` : ""}
                  </span>
                </div>
                <span className="text-xs text-[#777386]">
                  {new Date(log.createdAt).toLocaleString("pt-BR")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
