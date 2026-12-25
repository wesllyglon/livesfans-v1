import { describe, expect, it } from "vitest";
import { GET as getSitemapIndex } from "@/app/sitemap.xml/route";
import { GET as getLivesSitemap } from "@/app/sitemaps/lives.xml/route";
import { GET as getImagesSitemap } from "@/app/sitemaps/images.xml/route";
import {
  buildArticleJsonLd,
  buildCreatorProfileJsonLd,
  buildLiveBroadcastJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@/modules/seo/structured-data";
import {
  normalizeRedirectPath,
  upsertSeoRedirect,
} from "@/modules/seo/redirect-service";
import { validateXmlStructure } from "@/modules/seo/sitemap-service";

describe("Technical SEO & Sitemaps (Phase 3)", () => {
  it("generates valid sitemap index XML referencing all sub-sitemaps", async () => {
    const res = await getSitemapIndex();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/xml");

    const xml = await res.text();
    expect(validateXmlStructure(xml)).toBe(true);
    expect(xml).toContain("/sitemaps/pt-br.xml");
    expect(xml).toContain("/sitemaps/lives.xml");
    expect(xml).toContain("/sitemaps/creators.xml");
    expect(xml).toContain("/sitemaps/categories.xml");
    expect(xml).toContain("/sitemaps/articles.xml");
    expect(xml).toContain("/sitemaps/images.xml");
  });

  it("generates valid lives and images sitemaps gracefully even without DB rows", async () => {
    const [livesRes, imagesRes] = await Promise.all([
      getLivesSitemap(),
      getImagesSitemap(),
    ]);

    expect(livesRes.status).toBe(200);
    expect(imagesRes.status).toBe(200);
    expect(validateXmlStructure(await livesRes.text())).toBe(true);
    expect(validateXmlStructure(await imagesRes.text())).toBe(true);
  });

  it("builds valid JSON-LD structured data with adult compliance and no private URLs", () => {
    const org = buildOrganizationJsonLd("https://livesfans.com");
    const site = buildWebsiteJsonLd("https://livesfans.com");
    const live = buildLiveBroadcastJsonLd({
      slug: "neon-lounge",
      title: "Neon Lounge VIP",
      description: "Transmissão ao vivo exclusiva.",
      coverImageUrl: "/cover.jpg",
      priceCents: 2990,
      currency: "BRL",
      baseUrl: "https://livesfans.com",
    });
    const creator = buildCreatorProfileJsonLd({
      name: "Marina Demo",
      slug: "marina-demo",
      bio: "Criadora verificada.",
      baseUrl: "https://livesfans.com",
    });
    const article = buildArticleJsonLd({
      title: "Guia LivesFans",
      description: "Como funciona a plataforma.",
      path: "/pt-br/blog/guia-livesfans",
      baseUrl: "https://livesfans.com",
    });

    expect(org["@type"]).toBe("Organization");
    expect(site.potentialAction["@type"]).toBe("SearchAction");
    expect(live["@type"]).toBe("BroadcastEvent");
    expect(live.isFamilyFriendly).toBe(false);
    expect(JSON.stringify(live)).not.toContain(".m3u8");
    expect(creator["@type"]).toBe("ProfilePage");
    expect(article["@type"]).toBe("Article");
  });

  it("normalizes redirect paths and rejects invalid status codes or self-loops", async () => {
    expect(normalizeRedirectPath("antigo/")).toBe("/antigo");
    expect(normalizeRedirectPath("/")).toBe("/");

    await expect(
      upsertSeoRedirect({
        sourcePath: "/mesmo",
        targetPath: "/mesmo/",
        statusCode: 301,
      })
    ).rejects.toThrow("REDIRECT_SELF_LOOP");

    await expect(
      upsertSeoRedirect({
        sourcePath: "/a",
        targetPath: "/b",
        statusCode: 404,
      })
    ).rejects.toThrow("INVALID_REDIRECT_STATUS_CODE");
  });
});
