import { describe, expect, it } from "vitest";
import {
  LIVE_SUBCATEGORIES,
  matchesSubcategoryText,
} from "@/modules/external-lives/categories";
import {
  mergeAndDeduplicateLives,
  normalizeBcprmModels,
  normalizeBellooModels,
} from "@/modules/external-lives/service";
import { buildContextualFlirtPhrases } from "@/components/chat/FakeLiveChat";

describe("External lives normalization & fallback", () => {
  it("normalizes valid bcprm.com models and filters invalid ones", () => {
    const result = normalizeBcprmModels({
      online_models: 120,
      models: [
        {
          username: "MayaVIP",
          profile_images: { thumbnail_image_small: "https://cdn.bcprm.com/av.jpg" },
          live_images: { thumbnail_image_medium: "https://cdn.bcprm.com/cov.jpg" },
          stream_feed_url: "https://edge.bcprm.com/maya/playlist.m3u8",
          turns_on: "dance and music",
          members_count: 85,
        },
        {
          username: "InvalidStream",
          live_images: { thumbnail_image_medium: "https://cdn.bcprm.com/cov2.jpg" },
          stream_feed_url: "ftp://invalid.example.com/stream.m3u8",
        },
      ],
    });

    expect(result.totalOnline).toBe(120);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.creatorName).toBe("MayaVIP");
    expect(result.items[0]?.source).toBe("bcprm");
  });

  it("normalizes belloo.cam fallback models", () => {
    const items = normalizeBellooModels({
      models: [
        {
          id: 99,
          username: "LunaStar",
          previewUrlThumbSmall: "https://cdn.belloo.cam/small.jpg",
          previewUrlThumbBig: "https://cdn.belloo.cam/big.jpg",
          hlsPlaylist: "https://stream.belloo.cam/luna.m3u8",
          viewersCount: 44,
        },
      ],
    });

    expect(items).toHaveLength(1);
    expect(items[0]?.id).toBe("belloo-99");
    expect(items[0]?.source).toBe("belloo");
    expect(items[0]?.viewersCount).toBe(44);
  });

  it("prioritizes contextual flirt phrases for dance/music streams", () => {
    const phrases = buildContextualFlirtPhrases("MayaVIP", "Show", "dance music");
    expect(phrases[0]).toContain("MayaVIP");
    expect(phrases[0].toLowerCase()).toContain("rebolado");
  });

  it("merges, deduplicates, and sorts aggressive sweep results by viewersCount", () => {
    const merged = mergeAndDeduplicateLives([
      [
        {
          id: "bcprm-maya",
          username: "MayaVIP",
          creatorName: "MayaVIP",
          avatarUrl: "https://cdn.example.com/a.jpg",
          coverUrl: "https://cdn.example.com/c.jpg",
          streamUrl: "https://cdn.example.com/s1.m3u8",
          description: "",
          tags: [],
          viewersCount: 150,
          source: "bcprm",
        },
      ],
      [
        {
          id: "belloo-1",
          username: "mayavip",
          creatorName: "mayavip",
          avatarUrl: "https://cdn.example.com/a2.jpg",
          coverUrl: "https://cdn.example.com/c2.jpg",
          streamUrl: "https://cdn.example.com/s1.m3u8",
          description: "",
          tags: [],
          viewersCount: 999,
          source: "belloo",
        },
        {
          id: "belloo-2",
          username: "LunaStar",
          creatorName: "LunaStar",
          avatarUrl: "https://cdn.example.com/a3.jpg",
          coverUrl: "https://cdn.example.com/c3.jpg",
          streamUrl: "https://cdn.example.com/s2.m3u8",
          description: "",
          tags: [],
          viewersCount: 300,
          source: "belloo",
        },
      ],
    ]);

    expect(merged).toHaveLength(2);
    expect(merged[0]?.username).toBe("LunaStar");
    expect(merged[1]?.username).toBe("MayaVIP");
  });

  it("identifies all 11 requested subcategories and matches bilingual keywords", () => {
    expect(LIVE_SUBCATEGORIES).toHaveLength(11);
    expect(matchesSubcategoryText("amateur girl next door", "amador")).toBe(true);
    expect(matchesSubcategoryText("hot couple show", "casal")).toBe(true);
    expect(matchesSubcategoryText("ebony queen", "ebone")).toBe(true);
    expect(matchesSubcategoryText("japanese asian live", "asian")).toBe(true);
    expect(matchesSubcategoryText("blonde solo", "ebone")).toBe(false);
  });
});
