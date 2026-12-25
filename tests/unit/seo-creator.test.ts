import { describe, expect, it } from "vitest";
import { evaluateCreatorIndexability } from "@/modules/seo/creator-seo-service";

describe("Creator SEO & Quality Gate (Phase 4)", () => {
  it("blocks indexing for inactive or empty creator profiles", () => {
    const inactive = evaluateCreatorIndexability({
      isActive: false,
      bio: "Biografia longa o suficiente para passar no teste de qualidade.",
      publishedLivesCount: 3,
      avatarUrl: "/avatar.jpg",
    });
    expect(inactive.indexable).toBe(false);
    expect(inactive.score).toBe(0);

    const shortBio = evaluateCreatorIndexability({
      isActive: true,
      bio: "Oi!",
      publishedLivesCount: 2,
      avatarUrl: "/avatar.jpg",
    });
    expect(shortBio.indexable).toBe(false);
    expect(shortBio.reasons.some((r) => r.includes("Biografia"))).toBe(true);

    const noLives = evaluateCreatorIndexability({
      isActive: true,
      bio: "Criadora verificada com transmissões exclusivas semanais.",
      publishedLivesCount: 0,
      avatarUrl: "/avatar.jpg",
    });
    expect(noLives.indexable).toBe(false);
    expect(noLives.reasons.some((r) => r.includes("transmissão"))).toBe(true);
  });

  it("allows indexing for active creators with sufficient bio and published lives", () => {
    const result = evaluateCreatorIndexability({
      isActive: true,
      bio: "Criadora verificada com transmissões ao vivo exclusivas em 4K e chat interativo.",
      publishedLivesCount: 4,
      avatarUrl: "/avatar.jpg",
    });

    expect(result.indexable).toBe(true);
    expect(result.score).toBe(100);
    expect(result.reasons).toHaveLength(0);
  });
});
