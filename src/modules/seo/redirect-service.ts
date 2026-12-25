import { prisma } from "@/lib/database/prisma";

const ALLOWED_REDIRECT_CODES = new Set([301, 302, 410]);

export function normalizeRedirectPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (withSlash.length > 1 && withSlash.endsWith("/")) {
    return withSlash.slice(0, -1);
  }
  return withSlash;
}

export async function upsertSeoRedirect(params: {
  sourcePath: string;
  targetPath: string;
  statusCode?: number;
  isActive?: boolean;
  adminUserId?: string;
}) {
  const sourcePath = normalizeRedirectPath(params.sourcePath);
  const targetPath = params.targetPath.startsWith("http")
    ? params.targetPath.trim()
    : normalizeRedirectPath(params.targetPath);
  const statusCode = params.statusCode ?? 301;

  if (!ALLOWED_REDIRECT_CODES.has(statusCode)) {
    throw new Error("INVALID_REDIRECT_STATUS_CODE");
  }

  if (sourcePath === targetPath) {
    throw new Error("REDIRECT_SELF_LOOP");
  }

  return prisma.seoRedirect.upsert({
    where: { sourcePath },
    update: {
      targetPath,
      statusCode,
      isActive: params.isActive ?? true,
    },
    create: {
      sourcePath,
      targetPath,
      statusCode,
      isActive: params.isActive ?? true,
      createdById: params.adminUserId ?? null,
    },
  });
}

export async function resolveSeoRedirect(pathname: string) {
  const sourcePath = normalizeRedirectPath(pathname);
  const redirect = await prisma.seoRedirect
    .findUnique({
      where: { sourcePath },
    })
    .catch(() => null);

  if (!redirect || !redirect.isActive) return null;

  await prisma.seoRedirect
    .update({
      where: { id: redirect.id },
      data: { hitCount: { increment: 1 } },
    })
    .catch(() => null);

  return redirect;
}

export async function listSeoRedirects(take: number = 100) {
  return prisma.seoRedirect
    .findMany({
      orderBy: { createdAt: "desc" },
      take: Math.min(200, take),
    })
    .catch(() => []);
}

export async function deleteSeoRedirect(id: string) {
  return prisma.seoRedirect.delete({ where: { id } });
}
