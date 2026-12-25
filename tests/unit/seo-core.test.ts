import { describe, expect, it } from "vitest";
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildSeoMetadata,
} from "@/modules/seo/metadata-builder";
import {
  isPrivateNoindexPath,
  validateSeoMetadata,
} from "@/modules/seo/validator";
import robots from "@/app/robots";

describe("SEO Core Engine", () => {
  it("builds canonical URLs properly for root and subpaths", () => {
    expect(buildCanonicalUrl("/", "https://livesfans.com")).toBe(
      "https://livesfans.com"
    );
    expect(buildCanonicalUrl("/lives/demo", "https://livesfans.com/")).toBe(
      "https://livesfans.com/lives/demo"
    );
  });

  it("forces noindex/nofollow and omits canonical on private routes", () => {
    expect(isPrivateNoindexPath("/checkout")).toBe(true);
    expect(isPrivateNoindexPath("/admin/dashboard")).toBe(true);
    expect(isPrivateNoindexPath("/minha-conta")).toBe(true);
    expect(isPrivateNoindexPath("/lives/demo-vip")).toBe(false);

    const meta = buildSeoMetadata({
      pathname: "/checkout",
      locale: "pt-BR",
      title: "Checkout",
      description: "Finalização de assinatura individual no LivesFans.",
      robotsIndex: true,
      robotsFollow: true,
      isAdultContent: true,
    });

    expect(meta.robots).toEqual({
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    });
    expect(meta.alternates).toBeUndefined();
    expect(meta.other).toBeUndefined();
  });

  it("generates Open Graph, Twitter Cards, canonical and adult rating meta for public adult pages", () => {
    const meta = buildSeoMetadata({
      pathname: "/lives/neon-lounge",
      locale: "pt-BR",
      title: "Neon Lounge VIP — Transmissão 4K",
      description:
        "Assista à transmissão ao vivo Neon Lounge VIP com prévia gratuita de 60 segundos.",
      ogImageUrl: "/images/logo-livesfans.png",
      ogImageAlt: "Capa Neon Lounge VIP",
      isAdultContent: true,
      canonicalBaseUrl: "https://livesfans.com",
    });

    expect(meta.alternates?.canonical).toBe(
      "https://livesfans.com/lives/neon-lounge"
    );
    expect(meta.openGraph?.title).toBe("Neon Lounge VIP — Transmissão 4K");
    expect((meta.twitter as { card?: string } | undefined)?.card).toBe(
      "summary_large_image"
    );
    expect(meta.other).toEqual({ rating: "adult" });
  });

  it("builds valid BreadcrumbList JSON-LD", () => {
    const jsonLd = buildBreadcrumbJsonLd(
      [
        { name: "Início", path: "/" },
        { name: "Lives", path: "/lives" },
      ],
      "https://livesfans.com"
    );

    expect(jsonLd["@type"]).toBe("BreadcrumbList");
    expect(jsonLd.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Início",
        item: "https://livesfans.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Lives",
        item: "https://livesfans.com/lives",
      },
    ]);
  });

  it("detects duplicate titles, identical title/description, and invalid canonical URLs", () => {
    const invalid = validateSeoMetadata(
      {
        seoTitle: "Título Repetido",
        metaDescription: "Título Repetido",
        canonicalUrl: "ftp://invalid.example.com",
        ogImageUrl: "/cover.png",
        imageAltDefault: "",
      },
      { existingTitles: ["título repetido"] }
    );

    expect(invalid.valid).toBe(false);
    expect(invalid.issues.some((i) => i.field === "seoTitle")).toBe(true);
    expect(invalid.issues.some((i) => i.field === "canonicalUrl")).toBe(true);
    expect(invalid.issues.some((i) => i.field === "imageAltDefault")).toBe(true);
  });

  it("generates robots.txt disallowing private routes and pointing to sitemap", () => {
    const r = robots();
    expect(r.sitemap).toContain("/sitemap.xml");
    const firstRule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(firstRule.disallow).toContain("/admin");
    expect(firstRule.disallow).toContain("/checkout");
    expect(firstRule.disallow).toContain("/api");
  });
});
