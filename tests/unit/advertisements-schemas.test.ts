import { describe, expect, it } from "vitest";
import { createAdvertisementSchema } from "@/modules/advertisements/schemas";

describe("Advertisements schema validation", () => {
  it("accepts valid HTTPS advertisement", () => {
    const res = createAdvertisementSchema.safeParse({
      title: "Banner VIP",
      type: "BANNER_HORIZONTAL",
      mediaUrl: "https://cdn.example.com/ad.webp",
      mediaType: "IMAGE",
      targetUrl: "https://partner.example.com/offer",
      position: "homepage",
    });
    expect(res.success).toBe(true);
  });

  it("rejects unsafe targetUrl or internal SSRF mediaUrl", () => {
    const res = createAdvertisementSchema.safeParse({
      title: "Banner Malicioso",
      type: "BANNER_HORIZONTAL",
      mediaUrl: "https://127.0.0.1/ad.webp",
      targetUrl: "javascript:alert(1)",
      position: "homepage",
    });
    expect(res.success).toBe(false);
  });
});
