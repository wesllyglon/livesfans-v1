import { Card } from "@/components/ui/Card";

export default function AdminRelatoriosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Relatórios & Exportações
        </h1>
        <p className="text-sm text-[#777386]">
          Exporte dados financeiros e auditoria para contabilidade e controle.
        </p>
      </div>

      <Card className="space-y-4 p-6">
        <h2 className="font-semibold text-[#171421]">
          Exportação de Pagamentos (CSV)
        </h2>
        <p className="text-sm text-[#777386]">
          Inclui ID da transação, usuário, transmissão, provedor, método,
          valor, moeda, status e data.
        </p>
        <a
          href="/api/admin/reports/export"
          className="inline-flex min-h-11 items-center rounded-xl bg-[#00AFF0] px-5 text-sm font-medium text-white hover:bg-[#008CCF]"
        >
          Baixar Relatório CSV
        </a>
      </Card>
    </div>
  );
}
