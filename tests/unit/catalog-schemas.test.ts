import { describe, expect, it } from "vitest";
import { catalogQuerySchema } from "@/modules/lives/catalog-schemas";

describe("Catalog query schema", () => {
  it("applies default sort and limit", () => {
    const parsed = catalogQuerySchema.parse({});
    expect(parsed.sort).toBe("recent");
    expect(parsed.limit).toBe(24);
    expect(parsed.featured).toBe(false);
  });

  it("parses valid cursor, category, featured and sort", () => {
    const parsed = catalogQuerySchema.parse({
      q: "vip",
      category: "vip-exclusive",
      featured: "true",
      sort: "popular",
      cursor: "clive12345",
      limit: "16",
    });

    expect(parsed.q).toBe("vip");
    expect(parsed.category).toBe("vip-exclusive");
    expect(parsed.featured).toBe(true);
    expect(parsed.sort).toBe("popular");
    expect(parsed.cursor).toBe("clive12345");
    expect(parsed.limit).toBe(16);
  });

  it("rejects excessive limit > 48", () => {
    const parsed = catalogQuerySchema.safeParse({ limit: "200" });
    expect(parsed.success).toBe(false);
  });
});
