import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminPagamentosPage() {
  const payments = await prisma.payment
    .findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { email: true } },
        live: { select: { title: true } },
      },
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
            Financeiro & Pagamentos
          </h1>
          <p className="text-sm text-[#777386]">
            Transações Mercado Pago (PIX), Stripe e concessões manuais.
          </p>
        </div>

        <a
          href="/api/admin/reports/export"
          className="inline-flex min-h-10 items-center rounded-xl bg-[#00AFF0] px-4 text-sm font-medium text-white hover:bg-[#008CCF]"
        >
          Exportar CSV
        </a>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Usuário</th>
              <th className="px-4 py-3">Transmissão</th>
              <th className="px-4 py-3">Provedor</th>
              <th className="px-4 py-3">Valor</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 text-[#777386]">{p.user.email}</td>
                <td className="px-4 py-3 font-medium">{p.live.title}</td>
                <td className="px-4 py-3 text-xs">
                  {p.provider} ({p.method})
                </td>
                <td className="px-4 py-3 font-semibold">
                  {(p.amountCents / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: p.currency,
                  })}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={p.status === "APPROVED" ? "new" : "neutral"}>
                    {p.status}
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
