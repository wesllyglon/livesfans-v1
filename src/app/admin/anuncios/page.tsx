import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminAnunciosPage() {
  const ads = await prisma.advertisement
    .findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Gerenciador de Anúncios
        </h1>
        <p className="text-sm text-[#777386]">
          Campanhas publicitárias, impressões, cliques e CTR por posicionamento.
        </p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Posição</th>
              <th className="px-4 py-3">Impressões</th>
              <th className="px-4 py-3">Cliques</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {ads.map((ad) => (
              <tr key={ad.id}>
                <td className="px-4 py-3 font-medium">{ad.title}</td>
                <td className="px-4 py-3 text-xs text-[#777386]">{ad.type}</td>
                <td className="px-4 py-3 text-xs">{ad.position}</td>
                <td className="px-4 py-3">{ad.impressionsCount}</td>
                <td className="px-4 py-3">{ad.clicksCount}</td>
                <td className="px-4 py-3">
                  <Badge tone={ad.isActive ? "new" : "neutral"}>
                    {ad.isActive ? "Ativo" : "Pausado"}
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
