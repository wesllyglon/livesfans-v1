import {
  findSubcategoryBySlug,
  matchesSubcategoryText,
} from "./categories";

export interface NormalizedExternalLive {
  id: string;
  username: string;
  creatorName: string;
  avatarUrl: string;
  coverUrl: string;
  streamUrl: string;
  description: string;
  tags: string[];
  viewersCount: number;
  source: "bcprm" | "belloo";
}

export interface ExternalLivesResponse {
  items: NormalizedExternalLive[];
  totalOnline: number;
  source: "bcprm" | "belloo" | "hybrid" | "none";
  limit: number;
  offset: number;
}

interface BcprmRawModel {
  username?: string;
  profile_images?: { thumbnail_image_small?: string };
  live_images?: { thumbnail_image_medium?: string };
  stream_feed_url?: string;
  turns_on?: string;
  tags?: string[];
  members_count?: number;
}

interface BcprmRawResponse {
  models?: BcprmRawModel[];
  online_models?: number;
}

interface BellooRawModel {
  id?: string | number;
  username?: string;
  previewUrlThumbSmall?: string;
  previewUrlThumbBig?: string;
  hlsPlaylist?: string;
  viewersCount?: number;
  tags?: string[];
}

interface BellooRawResponse {
  models?: BellooRawModel[];
}

function isValidHttpUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

export function normalizeBcprmModels(
  data: BcprmRawResponse
): { items: NormalizedExternalLive[]; totalOnline: number } {
  const rawModels = Array.isArray(data?.models) ? data.models : [];
  const items: NormalizedExternalLive[] = [];

  for (const m of rawModels) {
    const username = typeof m.username === "string" ? m.username.trim() : "";
    const coverUrl = m.live_images?.thumbnail_image_medium;
    const streamUrl = m.stream_feed_url;

    if (!username || !isValidHttpUrl(coverUrl) || !isValidHttpUrl(streamUrl)) {
      continue;
    }

    items.push({
      id: `bcprm-${username}`,
      username,
      creatorName: username,
      avatarUrl: isValidHttpUrl(m.profile_images?.thumbnail_image_small)
        ? m.profile_images!.thumbnail_image_small!
        : coverUrl,
      coverUrl,
      streamUrl,
      description:
        typeof m.turns_on === "string" ? m.turns_on.trim() : "",
      tags: Array.isArray(m.tags)
        ? m.tags.filter((t): t is string => typeof t === "string")
        : [],
      viewersCount:
        typeof m.members_count === "number" && m.members_count >= 0
          ? m.members_count
          : 0,
      source: "bcprm",
    });
  }

  return {
    items,
    totalOnline:
      typeof data?.online_models === "number"
        ? data.online_models
        : items.length,
  };
}

export function normalizeBellooModels(
  data: BellooRawResponse
): NormalizedExternalLive[] {
  const rawModels = Array.isArray(data?.models) ? data.models : [];
  const items: NormalizedExternalLive[] = [];

  for (const m of rawModels) {
    const username = typeof m.username === "string" ? m.username.trim() : "";
    const coverUrl = m.previewUrlThumbBig;
    const streamUrl = m.hlsPlaylist;

    if (!username || !isValidHttpUrl(coverUrl) || !isValidHttpUrl(streamUrl)) {
      continue;
    }

    items.push({
      id: `belloo-${m.id ?? username}`,
      username,
      creatorName: username,
      avatarUrl: isValidHttpUrl(m.previewUrlThumbSmall)
        ? m.previewUrlThumbSmall!
        : coverUrl,
      coverUrl,
      streamUrl,
      description: "",
      tags: Array.isArray(m.tags)
        ? m.tags.filter((t): t is string => typeof t === "string")
        : [],
      viewersCount:
        typeof m.viewersCount === "number" && m.viewersCount >= 0
          ? m.viewersCount
          : 0,
      source: "belloo",
    });
  }

  return items;
}

export function mergeAndDeduplicateLives(
  lists: NormalizedExternalLive[][]
): NormalizedExternalLive[] {
  const seenUsernames = new Set<string>();
  const seenStreams = new Set<string>();
  const merged: NormalizedExternalLive[] = [];

  for (const list of lists) {
    for (const item of list) {
      const keyUser = item.username.toLowerCase();
      const keyStream = item.streamUrl.trim();
      if (seenUsernames.has(keyUser) || seenStreams.has(keyStream)) {
        continue;
      }
      seenUsernames.add(keyUser);
      seenStreams.add(keyStream);
      merged.push(item);
    }
  }

  return merged.sort((a, b) => b.viewersCount - a.viewersCount);
}

async function fetchBcprmPage(
  limit: number,
  offset: number
): Promise<{ items: NormalizedExternalLive[]; totalOnline: number }> {
  const url = `https://bcprm.com/api/v2/models-online?c=743541&client_ip=2.2.2.2&sort=rank&limit=${limit}&offset=${offset}`;
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) return { items: [], totalOnline: 0 };
  const json = (await res.json()) as BcprmRawResponse;
  return normalizeBcprmModels(json);
}

async function fetchBellooPage(
  limit: number,
  offset: number,
  primaryTag = "girls"
): Promise<NormalizedExternalLive[]> {
  const url = `https://belloo.cam/api/front/models?limit=${limit}&offset=${offset}&primaryTag=${encodeURIComponent(primaryTag)}&filterGroupTags=%5B%5B%22mobile%22%5D%5D&sortBy=stripRanking`;
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) return [];
  const json = (await res.json()) as BellooRawResponse;
  return normalizeBellooModels(json);
}

/**
 * Varredura agressiva paralela em múltiplas páginas de bcprm.com + belloo.cam
 * para manter a landing page e o catálogo sempre abastecidos com lives novas online.
 */
export async function fetchAggressiveExternalLives(
  targetLimit = 48,
  categorySlug?: string,
  offset = 0
): Promise<ExternalLivesResponse> {
  const safeLimit = Math.min(96, Math.max(8, targetLimit));
  const safeOffset = Math.max(0, offset);
  const subcat = categorySlug ? findSubcategoryBySlug(categorySlug) : undefined;
  const bellooPrimaryTag = subcat?.bellooTag ?? "girls";

  const results = await Promise.allSettled([
    fetchBcprmPage(48, safeOffset),
    fetchBcprmPage(48, safeOffset + 48),
    fetchBellooPage(48, safeOffset, bellooPrimaryTag),
    fetchBellooPage(32, safeOffset + 48, bellooPrimaryTag),
  ]);

  const bcprmBatches: NormalizedExternalLive[][] = [];
  const bellooBatches: NormalizedExternalLive[][] = [];
  let maxOnline = 0;

  if (results[0].status === "fulfilled") {
    bcprmBatches.push(results[0].value.items);
    maxOnline = Math.max(maxOnline, results[0].value.totalOnline);
  }
  if (results[1].status === "fulfilled") {
    bcprmBatches.push(results[1].value.items);
    maxOnline = Math.max(maxOnline, results[1].value.totalOnline);
  }
  if (results[2].status === "fulfilled") {
    bellooBatches.push(results[2].value);
  }
  if (results[3].status === "fulfilled") {
    bellooBatches.push(results[3].value);
  }

  let merged = mergeAndDeduplicateLives([
    ...bcprmBatches,
    ...bellooBatches,
  ]);

  if (categorySlug && subcat) {
    const filtered = merged.filter((item) => {
      const corpus = `${item.username} ${item.description} ${item.tags.join(" ")}`;
      return matchesSubcategoryText(corpus, categorySlug);
    });
    merged = filtered;
  }

  merged = merged.slice(0, safeLimit);

  const hasBcprm = bcprmBatches.some((b) => b.length > 0);
  const hasBelloo = bellooBatches.some((b) => b.length > 0);
  const source =
    hasBcprm && hasBelloo
      ? "hybrid"
      : hasBcprm
        ? "bcprm"
        : hasBelloo
          ? "belloo"
          : "none";

  return {
    items: merged,
    totalOnline: Math.max(maxOnline, merged.length),
    source,
    limit: safeLimit,
    offset: safeOffset,
  };
}

export async function fetchExternalLiveStreams(
  limit = 24,
  offset = 0
): Promise<ExternalLivesResponse> {
  const safeLimit = Math.min(48, Math.max(1, limit));
  const safeOffset = Math.max(0, offset);

  try {
    const primary = await fetchBcprmPage(safeLimit, safeOffset);
    if (primary.items.length > 0) {
      return {
        items: primary.items,
        totalOnline: primary.totalOnline,
        source: "bcprm",
        limit: safeLimit,
        offset: safeOffset,
      };
    }
  } catch {
    // Fallback automático para Fonte 2
  }

  try {
    const items = await fetchBellooPage(safeLimit, safeOffset);
    if (items.length > 0) {
      return {
        items,
        totalOnline: items.length,
        source: "belloo",
        limit: safeLimit,
        offset: safeOffset,
      };
    }
  } catch {
    // Retorna vazio sem travar a interface
  }

  return {
    items: [],
    totalOnline: 0,
    source: "none",
    limit: safeLimit,
    offset: safeOffset,
  };
}
