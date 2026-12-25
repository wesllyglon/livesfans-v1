import { prisma } from "@/lib/database/prisma";

export function extractDomainFromUrl(url: string): string {
  const parsed = new URL(url);
  return parsed.hostname.toLowerCase();
}

export async function upsertSeoBacklink(params: {
  sourceUrl: string;
  targetUrl: string;
  anchorText?: string | null;
  relType?: string;
  status?: "ACTIVE" | "BROKEN" | "LOST" | "OUTREACH";
  domainAuthority?: number | null;
}) {
  const referringDomain = extractDomainFromUrl(params.sourceUrl);
  return prisma.seoBacklink.upsert({
    where: { sourceUrl: params.sourceUrl.trim() },
    update: {
      referringDomain,
      targetUrl: params.targetUrl.trim(),
      anchorText: params.anchorText ?? null,
      relType: params.relType ?? "dofollow",
      status: params.status ?? "ACTIVE",
      domainAuthority: params.domainAuthority ?? null,
    },
    create: {
      sourceUrl: params.sourceUrl.trim(),
      referringDomain,
      targetUrl: params.targetUrl.trim(),
      anchorText: params.anchorText ?? null,
      relType: params.relType ?? "dofollow",
      status: params.status ?? "ACTIVE",
      domainAuthority: params.domainAuthority ?? null,
    },
  });
}

export async function listSeoBacklinks(take: number = 100) {
  return prisma.seoBacklink
    .findMany({
      orderBy: { createdAt: "desc" },
      take: Math.min(200, take),
    })
    .catch(() => []);
}
