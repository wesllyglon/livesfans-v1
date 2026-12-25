import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  buildHreflangLanguages,
  buildSectionAlternates,
  getLocalizedPath,
  parseUrlLocaleSegment,
  resolveSectionBySlug,
  validateHreflangEquivalence,
} from "@/modules/seo/i18n";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";
import { GET as getLocaleSitemap } from "@/app/sitemaps/[locale]/route";

describe("International SEO (Phase 2)", () => {
  it("maps URL locale segments and localized section slugs accurately", () => {
    expect(parseUrlLocaleSegment("pt-br")).toBe("pt-BR");
    expect(parseUrlLocaleSegment("en")).toBe("en");
    expect(parseUrlLocaleSegment("es")).toBe("es");
    expect(parseUrlLocaleSegment("fr")).toBeNull();

    expect(getLocalizedPath("pt-BR", "creators")).toBe("/pt-br/criadores");
    expect(getLocalizedPath("en", "creators")).toBe("/en/creators");
    expect(getLocalizedPath("es", "creators")).toBe("/es/creadores");
    expect(getLocalizedPath("es", "lives")).toBe("/es/en-vivo");

    expect(resolveSectionBySlug("es", "en-vivo")).toBe("lives");
    expect(resolveSectionBySlug("pt-BR", "creators")).toBeNull();
  });

  it("builds hreflang alternates including self-reference and x-default", () => {
    const alternates = buildSectionAlternates("categories");
    const check = validateHreflangEquivalence("en", alternates);
    expect(check.valid).toBe(true);

    const languages = buildHreflangLanguages(alternates, "https://livesfans.com");
    expect(languages["pt-BR"]).toBe("https://livesfans.com/pt-br/categorias");
    expect(languages.en).toBe("https://livesfans.com/en/categories");
    expect(languages.es).toBe("https://livesfans.com/es/categorias");
    expect(languages["x-default"]).toBe(
      "https://livesfans.com/pt-br/categorias"
    );
  });

  it("detects missing self-reference in hreflang equivalence validation", () => {
    const check = validateHreflangEquivalence("es", {
      "pt-BR": "/pt-br/lives",
      en: "/en/lives",
    });
    expect(check.valid).toBe(false);
    expect(check.errors[0]).toContain("es");
  });

  it("embeds canonical and hreflang languages in buildSeoMetadata", () => {
    const meta = buildSeoMetadata({
      pathname: "/en/creators",
      locale: "en",
      title: "Verified Creators — LivesFans",
      description:
        "Discover verified creators on LivesFans and follow their exclusive live broadcasts.",
      isAdultContent: true,
      canonicalBaseUrl: "https://livesfans.com",
      alternatesByLocale: buildSectionAlternates("creators"),
    });

    expect(meta.alternates?.canonical).toBe(
      "https://livesfans.com/en/creators"
    );
    expect(meta.alternates?.languages).toMatchObject({
      "pt-BR": "https://livesfans.com/pt-br/criadores",
      en: "https://livesfans.com/en/creators",
      es: "https://livesfans.com/es/creadores",
      "x-default": "https://livesfans.com/pt-br/criadores",
    });
  });

  it("generates international XML sitemap with xhtml:link alternates", async () => {
    const req = new NextRequest("https://livesfans.com/sitemaps/pt-br.xml");
    const res = await getLocaleSitemap(req, {
      params: Promise.resolve({ locale: "pt-br.xml" }),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/xml");

    const xml = await res.text();
    expect(xml).toContain("<loc>https://livesfans.com/pt-br</loc>");
    expect(xml).toContain('hreflang="pt-BR"');
    expect(xml).toContain('hreflang="en"');
    expect(xml).toContain('hreflang="es"');
    expect(xml).toContain('hreflang="x-default"');
  });
});
