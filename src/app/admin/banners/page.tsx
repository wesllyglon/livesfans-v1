import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function AdminBannersPage() {
  const banners = await prisma.banner
    .findMany({
      orderBy: { sortOrder: "asc" },
      take: 50,
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Banners da Plataforma
        </h1>
        <p className="text-sm text-[#777386]">
          Gerencie banners dinâmicos da homepage e áreas promocionais.
        </p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Posição</th>
              <th className="px-4 py-3">Ordem</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {banners.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium">{b.title}</td>
                <td className="px-4 py-3 text-xs">{b.placement}</td>
                <td className="px-4 py-3">{b.sortOrder}</td>
                <td className="px-4 py-3">
                  <Badge tone={b.isActive ? "new" : "neutral"}>
                    {b.isActive ? "Ativo" : "Inativo"}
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
