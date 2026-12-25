import { describe, expect, it } from "vitest";
import { SeoAuditSeverity } from "@prisma/client";
import { computeAuditScore } from "@/modules/seo/audit-service";
import { extractDomainFromUrl } from "@/modules/seo/backlink-service";

describe("Technical Audit & Backlinks (Phase 9)", () => {
  it("computes audit score based on issue severities", () => {
    expect(computeAuditScore([])).toBe(100);

    const score = computeAuditScore([
      {
        severity: SeoAuditSeverity.CRITICAL,
        category: "SITEMAP_INVALID",
        url: "/sitemap.xml",
        message: "Erro XML",
        recommendation: "Regenerar",
      },
      {
        severity: SeoAuditSeverity.HIGH,
        category: "DUPLICATE_TITLE",
        url: "/lives/a",
        message: "Duplicado",
        recommendation: "Corrigir",
      },
      {
        severity: SeoAuditSeverity.MEDIUM,
        category: "MISSING_IMAGE",
        url: "/lives/b",
        message: "Sem capa",
        recommendation: "Adicionar",
      },
    ]);

    expect(score).toBe(73);
  });

  it("extracts normalized referring domain from backlink source URL", () => {
    expect(
      extractDomainFromUrl("https://Portal.Example.COM/artigo-lives")
    ).toBe("portal.example.com");
  });
});
