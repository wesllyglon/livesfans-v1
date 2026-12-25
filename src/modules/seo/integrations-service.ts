import { Prisma, SeoIntegrationProvider } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { decryptSeoSecret, encryptSeoSecret } from "./crypto";

export async function listSeoIntegrationsSafe() {
  const rows = await prisma.seoIntegration
    .findMany({
      orderBy: { provider: "asc" },
      select: {
        id: true,
        provider: true,
        isConnected: true,
        configJson: true,
        lastSyncAt: true,
        lastError: true,
        updatedAt: true,
      },
    })
    .catch(() => []);

  const allProviders = Object.values(SeoIntegrationProvider);
  const byProvider = new Map(rows.map((r) => [r.provider, r]));

  return allProviders.map((provider) => {
    const row = byProvider.get(provider);
    return (
      row ?? {
        id: provider,
        provider,
        isConnected: false,
        configJson: null,
        lastSyncAt: null,
        lastError: null,
        updatedAt: null,
      }
    );
  });
}

export async function connectSeoIntegration(params: {
  provider: SeoIntegrationProvider;
  credentials: Record<string, string>;
  config?: Record<string, unknown>;
  adminUserId: string;
}) {
  const encryptedCredentials = encryptSeoSecret(
    JSON.stringify(params.credentials)
  );

  return prisma.seoIntegration.upsert({
    where: { provider: params.provider },
    update: {
      isConnected: true,
      encryptedCredentials,
      configJson: (params.config ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      lastError: null,
      updatedById: params.adminUserId,
    },
    create: {
      provider: params.provider,
      isConnected: true,
      encryptedCredentials,
      configJson: (params.config ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      updatedById: params.adminUserId,
    },
    select: {
      id: true,
      provider: true,
      isConnected: true,
      configJson: true,
      lastSyncAt: true,
      updatedAt: true,
    },
  });
}

export async function fetchSearchConsoleMetrics(params: {
  startDate: string;
  endDate: string;
  rowLimit?: number;
}) {
  const integration = await prisma.seoIntegration
    .findUnique({
      where: { provider: SeoIntegrationProvider.GOOGLE_SEARCH_CONSOLE },
    })
    .catch(() => null);

  if (
    !integration ||
    !integration.isConnected ||
    !integration.encryptedCredentials
  ) {
    return { connected: false as const, rows: [] };
  }

  const creds = JSON.parse(
    decryptSeoSecret(integration.encryptedCredentials)
  ) as { accessToken?: string; siteUrl?: string };

  if (!creds.accessToken || !creds.siteUrl) {
    return {
      connected: false as const,
      rows: [],
      error: "MISSING_GSC_TOKEN_OR_SITE_URL",
    };
  }

  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    creds.siteUrl
  )}/searchAnalytics/query`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      startDate: params.startDate,
      endDate: params.endDate,
      dimensions: ["query", "page", "country", "device"],
      rowLimit: params.rowLimit ?? 100,
    }),
  });

  if (!response.ok) {
    const errText = `GSC_HTTP_${response.status}`;
    await prisma.seoIntegration
      .update({
        where: { provider: SeoIntegrationProvider.GOOGLE_SEARCH_CONSOLE },
        data: { lastError: errText },
      })
      .catch(() => null);
    return { connected: true as const, rows: [], error: errText };
  }

  const json = (await response.json()) as {
    rows?: Array<{
      keys?: string[];
      clicks?: number;
      impressions?: number;
      ctr?: number;
      position?: number;
    }>;
  };

  await prisma.seoIntegration
    .update({
      where: { provider: SeoIntegrationProvider.GOOGLE_SEARCH_CONSOLE },
      data: { lastSyncAt: new Date(), lastError: null },
    })
    .catch(() => null);

  return { connected: true as const, rows: json.rows ?? [] };
}
