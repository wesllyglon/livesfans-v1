import { describe, expect, it } from "vitest";
import { buildStrictSeoSystemPrompt } from "@/modules/seo/ai-provider";
import { evaluateContentQuality } from "@/modules/seo/content-service";

describe("AI Content Engine & Quality Validation (Phase 6)", () => {
  it("builds strict non-hallucination system prompts per locale", () => {
    const prompt = buildStrictSeoSystemPrompt("pt-BR");
    expect(prompt).toContain("pt-BR");
    expect(prompt).toContain("Nunca invente");
  });

  it("rejects short or poorly structured editorial content", () => {
    const weak = evaluateContentQuality({
      seoTitle: "Curto",
      metaDescription: "Curto",
      h1Title: "H1",
      bodyMarkdown: "Texto pequeno sem subtítulos.",
    });

    expect(weak.passed).toBe(false);
    expect(weak.score).toBeLessThan(60);
    expect(weak.hasH2).toBe(false);
  });

  it("approves well-structured editorial content with H2 headings and sufficient length", () => {
    const body = [
      "## Como funcionam as transmissões ao vivo no LivesFans",
      Array.from({ length: 90 }, () => "transmissao").join(" "),
      "## Segurança e verificação de maioridade",
      Array.from({ length: 90 }, () => "plataforma").join(" "),
    ].join("\n\n");

    const strong = evaluateContentQuality({
      seoTitle: "Guia Completo de Transmissões ao Vivo — LivesFans",
      metaDescription:
        "Descubra como funcionam as transmissões ao vivo no LivesFans, prévia gratuita de 60 segundos e assinaturas individuais.",
      h1Title: "Guia Completo de Transmissões ao Vivo no LivesFans",
      bodyMarkdown: body,
    });

    expect(strong.passed).toBe(true);
    expect(strong.hasH2).toBe(true);
    expect(strong.wordCount).toBeGreaterThanOrEqual(150);
    expect(strong.score).toBeGreaterThanOrEqual(80);
  });
});
