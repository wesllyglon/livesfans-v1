import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { getUserLibrary } from "@/modules/subscriptions/service";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function HistoricoPage() {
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
          Histórico Financeiro e de Visualização
        </h1>
        <p className="text-sm text-[#777386]">
          Consulte suas transações e registros recentes de acesso.
        </p>
      </div>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-4 font-[family-name:var(--font-poppins)] text-lg font-semibold">
          Pagamentos
        </h2>
        {library.payments.length === 0 ? (
          <p className="text-sm text-[#777386]">Nenhum pagamento registrado.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EAE7F1] text-xs uppercase text-[#777386]">
              <tr>
                <th className="py-2 pr-4">Live</th>
                <th className="py-2 pr-4">Método</th>
                <th className="py-2 pr-4">Valor</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7F1]">
              {library.payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-4 font-medium">{p.live.title}</td>
                  <td className="py-2.5 pr-4 text-[#777386]">
                    {p.provider} ({p.method})
                  </td>
                  <td className="py-2.5 pr-4 font-semibold">
                    {(p.amountCents / 100).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: p.currency,
                    })}
                  </td>
                  <td className="py-2.5 pr-4">
                    <Badge tone={p.status === "APPROVED" ? "new" : "neutral"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 text-xs text-[#777386]">
                    {new Date(p.createdAt).toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-4 font-[family-name:var(--font-poppins)] text-lg font-semibold">
          Histórico de Visualização
        </h2>
        {library.accessLogs.length === 0 ? (
          <p className="text-sm text-[#777386]">
            Nenhuma visualização registrada.
          </p>
        ) : (
          <ul className="divide-y divide-[#EAE7F1] text-sm">
            {library.accessLogs.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-medium text-[#171421]">
                  {log.live.title}
                </span>
                <div className="flex items-center gap-3">
                  <Badge tone="primary">{log.accessType}</Badge>
                  <span className="text-xs text-[#777386]">
                    {new Date(log.createdAt).toLocaleString("pt-BR")}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
