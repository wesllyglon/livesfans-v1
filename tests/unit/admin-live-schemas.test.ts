import { describe, expect, it } from "vitest";
import { adminLiveCreateSchema } from "@/modules/lives/admin-schemas";

describe("Admin live creation schema", () => {
  const validLive = {
    title: "Show VIP Exclusivo",
    description: "Transmissão ao vivo exclusiva em alta definição para assinantes.",
    coverImageUrl: "https://cdn.example.com/covers/vip.webp",
    categoryId: "cat_vip",
    tags: ["vip", "hd"],
    priceCents: 2990,
    currency: "BRL",
    accessDurationHours: 24,
    streamUrl: "https://stream.example.com/hls/vip.m3u8",
    playerType: "HLS",
    status: "PUBLISHED",
  };

  it("accepts valid external HTTPS live payload", () => {
    const res = adminLiveCreateSchema.safeParse(validLive);
    expect(res.success).toBe(true);
  });

  it("rejects SSRF internal streamUrl", () => {
    const res = adminLiveCreateSchema.safeParse({
      ...validLive,
      streamUrl: "https://127.0.0.1:8080/internal.m3u8",
    });
    expect(res.success).toBe(false);
  });
});
