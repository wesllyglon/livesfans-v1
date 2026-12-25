import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function AdminConfiguracoesPage() {
  const integrations = [
    {
      name: "MySQL (DATABASE_URL)",
      configured: Boolean(process.env.DATABASE_URL),
    },
    {
      name: "Google OAuth",
      configured: Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ),
    },
    {
      name: "Mercado Pago (PIX)",
      configured: Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN),
    },
    {
      name: "Stripe (Internacional)",
      configured: Boolean(process.env.STRIPE_SECRET_KEY),
    },
    {
      name: "Ably Chat em Tempo Real",
      configured: Boolean(process.env.ABLY_API_KEY),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Configurações & Integrações
        </h1>
        <p className="text-sm text-[#777386]">
          Status das variáveis de ambiente e serviços conectados na Hostinger
          Cloud Startup.
        </p>
      </div>

      <Card className="divide-y divide-[#EAE7F1]">
        {integrations.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between px-5 py-4 text-sm"
          >
            <span className="font-medium text-[#171421]">{item.name}</span>
            <Badge tone={item.configured ? "new" : "previewUsed"}>
              {item.configured ? "Configurado" : "Pendente no .env"}
            </Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}
