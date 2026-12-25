import { describe, expect, it } from "vitest";
import {
  DEFAULT_SEO_MARKETS,
  listSeoMarkets,
  setSeoMarketStatus,
} from "@/modules/seo/markets-service";

describe("International Markets & Readiness (Phase 7)", () => {
  it("defines pt-BR as the default enabled market and 4 international targets", () => {
    const codes = DEFAULT_SEO_MARKETS.map((m) => m.code);
    expect(codes).toEqual(["pt-BR", "en-US", "es-ES", "es-MX", "en"]);

    const br = DEFAULT_SEO_MARKETS.find((m) => m.code === "pt-BR");
    expect(br?.isDefault).toBe(true);
    expect(br?.isEnabled).toBe(true);

    const others = DEFAULT_SEO_MARKETS.filter((m) => m.code !== "pt-BR");
    expect(others.every((m) => !m.isEnabled && !m.isDefault)).toBe(true);
  });

  it("prevents disabling the default pt-BR market", async () => {
    await expect(
      setSeoMarketStatus({ code: "pt-BR", isEnabled: false })
    ).rejects.toThrow("CANNOT_DISABLE_DEFAULT_MARKET");
  });

  it("returns default markets gracefully when DB is offline", async () => {
    const markets = await listSeoMarkets();
    expect(markets).toHaveLength(5);
  });
});
