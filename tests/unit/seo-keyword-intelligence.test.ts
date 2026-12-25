import { describe, expect, it } from "vitest";
import {
  detectKeywordCannibalization,
  scoreKeywordOpportunity,
} from "@/modules/seo/keyword-intelligence";

describe("Keyword Intelligence AI (Phase 5)", () => {
  it("scores keywords transparently without inventing metrics", () => {
    const unvalidated = scoreKeywordOpportunity({
      keyword: "assinar lives exclusivas",
      intent: "transaccional",
      priority: "Alta",
      searchVolume: null,
      difficulty: null,
      targetPath: "/pt-br/lives",
    });

    expect(unvalidated.metricsValidated).toBe(false);
    expect(unvalidated.breakdown.demandScore).toBe(0);
    expect(unvalidated.breakdown.competitionScore).toBe(0);
    expect(unvalidated.score).toBe(60);

    const validated = scoreKeywordOpportunity({
      keyword: "assinar lives exclusivas",
      intent: "transaccional",
      priority: "Alta",
      searchVolume: 5000,
      difficulty: 20,
      targetPath: "/pt-br/lives",
    });

    expect(validated.metricsValidated).toBe(true);
    expect(validated.score).toBeGreaterThan(unvalidated.score);
  });

  it("detects keyword cannibalization when multiple keywords map to the same URL and locale", () => {
    const conflicts = detectKeywordCannibalization([
      {
        keyword: "lives adultas brasil",
        locale: "PT_BR",
        targetPath: "/pt-br/lives",
      },
      {
        keyword: "assistir lives adultas",
        locale: "PT_BR",
        targetPath: "/pt-br/lives",
      },
      {
        keyword: "adult live streams",
        locale: "EN",
        targetPath: "/en/lives",
      },
    ]);

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].locale).toBe("PT_BR");
    expect(conflicts[0].targetPath).toBe("/pt-br/lives");
    expect(conflicts[0].keywords).toHaveLength(2);
  });
});
