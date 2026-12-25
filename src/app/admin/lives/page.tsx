import { prisma } from "@/lib/database/prisma";
import { AdminLivesManager } from "@/components/admin/AdminLivesManager";

export default async function AdminLivesPage() {
  const [lives, categories] = await Promise.all([
    prisma.live
      .findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          title: true,
          slug: true,
          priceCents: true,
          currency: true,
          playerType: true,
          status: true,
          isFeatured: true,
          category: { select: { id: true, name: true } },
        },
      })
      .catch(() => []),
    prisma.liveCategory
      .findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true },
      })
      .catch(() => []),
  ]);

  return <AdminLivesManager initialLives={lives} categories={categories} />;
}
