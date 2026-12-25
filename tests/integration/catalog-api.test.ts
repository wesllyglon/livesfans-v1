import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/permissions/rbac", () => ({
  getCurrentUserSession: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/modules/lives/catalog-service", () => ({
  queryCatalogLives: vi.fn().mockResolvedValue({
    items: [
      {
        id: "live_1",
        slug: "noite-vip",
        title: "Noite VIP",
        coverImageUrl: "https://cdn.example.com/cover.webp",
        priceCents: 2990,
        currency: "BRL",
        accessDurationHours: 24,
        isFeatured: true,
        isNew: true,
        previewEnabled: true,
        subscriptionCount: 42,
        publishedAt: "2026-12-23T18:00:00.000Z",
        category: { id: "cat_1", name: "VIP Exclusive", slug: "vip-exclusive" },
        userState: { hasActiveSubscription: false, hasUsedPreview: false },
      },
    ],
    nextCursor: "live_1",
    hasMore: true,
  }),
}));

import { GET } from "@/app/api/lives/route";

describe("GET /api/lives", () => {
  it("returns paginated catalog items without leaking streamUrl", async () => {
    const req = new NextRequest("http://localhost:3000/api/lives?limit=24");
    const res = await GET(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.hasMore).toBe(true);
    expect(body.nextCursor).toBe("live_1");
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).not.toHaveProperty("streamUrl");
  });

  it("returns 400 on invalid sort parameter", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/lives?sort=invalid_sort"
    );
    const res = await GET(req);
    expect(res.status).toBe(400);
  });
});
