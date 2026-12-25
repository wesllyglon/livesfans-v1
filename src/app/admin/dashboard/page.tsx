import { getAdminDashboardMetrics } from "@/modules/analytics/dashboard-service";
import { Card } from "@/components/ui/Card";

function formatBrl(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default async function AdminDashboardPage() {
  const m = await getAdminDashboardMetrics().catch(() => ({
    users: { total: 0, active: 0, newToday: 0 },
    lives: { total: 0, published: 0 },
    subscriptions: { active: 0 },
    payments: {
      approved: 0,
      pending: 0,
      refunded: 0,
      dailyRevenueCents: 0,
      monthlyRevenueCents: 0,
      yearlyRevenueCents: 0,
    },
    previews: { total: 0, conversionRate: 0 },
    advertisements: { active: 0 },
    security: { openEvents: 0 },
  }));

  const cards = [
    { label: "Receita Diária", value: formatBrl(m.payments.dailyRevenueCents) },
    { label: "Receita Mensal", value: formatBrl(m.payments.monthlyRevenueCents) },
    { label: "Receita Anual", value: formatBrl(m.payments.yearlyRevenueCents) },
    { label: "Assinaturas Ativas", value: String(m.subscriptions.active) },
    { label: "Usuários Totais / Ativos", value: `${m.users.total} / ${m.users.active}` },
    { label: "Novos Cadastros Hoje", value: String(m.users.newToday) },
    { label: "Lives Publicadas / Total", value: `${m.lives.published} / ${m.lives.total}` },
    { label: "Prévias / Conversão", value: `${m.previews.total} (${m.previews.conversionRate}%)` },
    { label: "Pagamentos Aprovados", value: String(m.payments.approved) },
    { label: "Pagamentos Pendentes", value: String(m.payments.pending) },
    { label: "Reembolsos", value: String(m.payments.refunded) },
    { label: "Eventos Segurança Abertos", value: String(m.security.openEvents) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Dashboard Master
        </h1>
        <p className="text-sm text-[#777386]">
          Visão geral operacional, financeira e de segurança do LivesFans.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => (
          <Card key={item.label} className="p-5">
            <p className="text-xs font-medium text-[#777386]">{item.label}</p>
            <p className="mt-1.5 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
              {item.value}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
