import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SeoLocale } from "@prisma/client";
import { parseKeywordsCsv } from "@/modules/seo/keyword-service";

describe("SEO Multilingual Keywords CSV", () => {
  it("parses all 2,126 multilingual keywords without inventing metrics", () => {
    const csvPath = path.join(
      process.cwd(),
      "prisma",
      "data",
      "livesfans_banco_palavras_chave_multilingue.csv"
    );
    const content = fs.readFileSync(csvPath, "utf8");
    const rows = parseKeywordsCsv(content);

    expect(rows.length).toBe(2126);

    const ptBrCount = rows.filter((r) => r.locale === SeoLocale.PT_BR).length;
    const enCount = rows.filter((r) => r.locale === SeoLocale.EN).length;
    const esCount = rows.filter((r) => r.locale === SeoLocale.ES).length;

    expect(ptBrCount).toBe(780);
    expect(enCount).toBe(673);
    expect(esCount).toBe(673);

    // "A validar" deve permanecer null (nunca inventar volume ou dificuldade)
    expect(rows.every((r) => r.searchVolume === null)).toBe(true);
    expect(rows.every((r) => r.difficulty === null)).toBe(true);
  });

  it("parses all 10,000 keywords from livesfans_10000_palavras_chave_seo.csv", () => {
    const csvPath = path.join(
      process.cwd(),
      "prisma",
      "data",
      "livesfans_10000_palavras_chave_seo.csv"
    );
    const content = fs.readFileSync(csvPath, "utf8");
    const rows = parseKeywordsCsv(content);

    expect(rows.length).toBe(10000);
    expect(rows.filter((r) => r.locale === SeoLocale.PT_BR).length).toBe(3320);
    expect(rows.filter((r) => r.locale === SeoLocale.EN).length).toBe(3340);
    expect(rows.filter((r) => r.locale === SeoLocale.ES).length).toBe(3340);
    expect(rows.every((r) => r.searchVolume === null)).toBe(true);
    expect(rows.every((r) => r.difficulty === null)).toBe(true);
  });

  it("parses numeric metrics when provided and deduplicates case-insensitively per locale", () => {
    const sample = [
      "palavra-chave,idioma,mercado,grupo,intencao,prioridade_inicial,volume_busca,dificuldade,observacao",
      "lives adultas,pt-BR,Brasil,Descoberta,Comercial,Alta,1200,35,Validado",
      "Lives Adultas,pt-BR,Brasil,Descoberta,Comercial,Alta,1200,35,Duplicado",
      "adult live stream,en,Global,Descoberta,Comercial,Alta,A validar,A validar,Pendente",
    ].join("\n");

    const rows = parseKeywordsCsv(sample);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      keyword: "lives adultas",
      locale: SeoLocale.PT_BR,
      searchVolume: 1200,
      difficulty: 35,
    });
    expect(rows[1]).toMatchObject({
      keyword: "adult live stream",
      locale: SeoLocale.EN,
      searchVolume: null,
      difficulty: null,
    });
  });
});
