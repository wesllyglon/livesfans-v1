import { prisma } from "@/lib/database/prisma";
import { Card } from "@/components/ui/Card";

export default async function AdminCategoriasPage() {
  const categories = await prisma.liveCategory
    .findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { lives: true } } },
    })
    .catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
          Categorias de Transmissões
        </h1>
        <p className="text-sm text-[#777386]">
          Gerencie as categorias exibidas no catálogo e no menu principal.
        </p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE7F1] bg-[#F8F7FC] text-xs uppercase text-[#777386]">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Ordem</th>
              <th className="px-4 py-3">Lives</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7F1]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-4 py-3 font-medium">{cat.name}</td>
                <td className="px-4 py-3 text-[#777386]">{cat.slug}</td>
                <td className="px-4 py-3">{cat.sortOrder}</td>
                <td className="px-4 py-3">{cat._count.lives}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
