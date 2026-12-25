import { prisma } from "@/lib/database/prisma";
import { CANONICAL_BASE_URL } from "./constants";
import { isPrivateNoindexPath } from "./validator";

export const MAX_URLS_PER_SITEMAP = 50000;

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function getSitemapBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? CANONICAL_BASE_URL).replace(
    /\/+$/,
    ""
  );
}

export function validateXmlStructure(xml: string): boolean {
  return (
    xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') &&
    (xml.includes("<sitemapindex") || xml.includes("<urlset")) &&
    (xml.includes("</sitemapindex>") || xml.includes("</urlset>"))
  );
}

async function recordSitemapStatus(params: {
  name: string;
  urlPath: string;
  urlCount: number;
  xml: string;
}) {
  const isValidXml = validateXmlStructure(params.xml);
  await prisma.seoSitemap
    .upsert({
      where: { name: params.name },
      update: {
        urlPath: params.urlPath,
        urlCount: params.urlCount,
        isValidXml,
        lastGeneratedAt: new Date(),
        lastError: isValidXml ? null : "INVALID_XML_STRUCTURE",
      },
      create: {
        name: params.name,
        urlPath: params.urlPath,
        urlCount: params.urlCount,
        isValidXml,
        lastGeneratedAt: new Date(),
        lastError: isValidXml ? null : "INVALID_XML_STRUCTURE",
      },
    })
    .catch(() => null);
}

export async function generateSitemapIndexXml(): Promise<string> {
  const baseUrl = getSitemapBaseUrl();
  const lastMod = new Date().toISOString();
  const sitemapPaths = [
    "/sitemaps/pt-br.xml",
    "/sitemaps/en.xml",
    "/sitemaps/es.xml",
    "/sitemaps/lives.xml",
    "/sitemaps/creators.xml",
    "/sitemaps/categories.xml",
    "/sitemaps/articles.xml",
    "/sitemaps/images.xml",
  ];

  const entries = sitemapPaths
    .map(
      (path) =>
        `  <sitemap>\n    <loc>${escapeXml(`${baseUrl}${path}`)}</loc>\n    <lastmod>${lastMod}</lastmod>\n  </sitemap>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>`;
  await recordSitemapStatus({
    name: "index",
    urlPath: "/sitemap.xml",
    urlCount: sitemapPaths.length,
    xml,
  });
  return xml;
}

export async function generateLivesSitemapXml(): Promise<string> {
  const baseUrl = getSitemapBaseUrl();
  const lives = await prisma.live
    .findMany({
      where: { status: "PUBLISHED" },
      orderBy: { updatedAt: "desc" },
      take: MAX_URLS_PER_SITEMAP,
      select: { slug: true, updatedAt: true },
    })
    .catch(() => []);

  const validLives = lives.filter(
    (l) => l.slug && !isPrivateNoindexPath(`/lives/${l.slug}`)
  );

  const urls = validLives
    .map(
      (live) =>
        `  <url>\n    <loc>${escapeXml(
          `${baseUrl}/lives/${encodeURIComponent(live.slug)}`
        )}</loc>\n    <lastmod>${live.updatedAt.toISOString()}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  await recordSitemapStatus({
    name: "lives",
    urlPath: "/sitemaps/lives.xml",
    urlCount: validLives.length,
    xml,
  });
  return xml;
}

export async function generateCreatorsSitemapXml(): Promise<string> {
  const baseUrl = getSitemapBaseUrl();
  const creators = await prisma.creator
    .findMany({
      where: { isActive: true, bio: { not: null } },
      orderBy: { updatedAt: "desc" },
      take: MAX_URLS_PER_SITEMAP,
      select: { slug: true, bio: true, updatedAt: true },
    })
    .catch(() => []);

  const eligible = creators.filter(
    (c) => c.bio && c.bio.trim().length >= 20
  );

  const urls = eligible
    .map(
      (creator) =>
        `  <url>\n    <loc>${escapeXml(
          `${baseUrl}/pt-br/criadores/${encodeURIComponent(creator.slug)}`
        )}</loc>\n    <lastmod>${creator.updatedAt.toISOString()}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  await recordSitemapStatus({
    name: "creators",
    urlPath: "/sitemaps/creators.xml",
    urlCount: eligible.length,
    xml,
  });
  return xml;
}

export async function generateCategoriesSitemapXml(): Promise<string> {
  const baseUrl = getSitemapBaseUrl();
  const categories = await prisma.liveCategory
    .findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: MAX_URLS_PER_SITEMAP,
      select: { slug: true, updatedAt: true },
    })
    .catch(() => []);

  const urls = categories
    .map(
      (cat) =>
        `  <url>\n    <loc>${escapeXml(
          `${baseUrl}/lives?category=${encodeURIComponent(cat.slug)}`
        )}</loc>\n    <lastmod>${cat.updatedAt.toISOString()}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  await recordSitemapStatus({
    name: "categories",
    urlPath: "/sitemaps/categories.xml",
    urlCount: categories.length,
    xml,
  });
  return xml;
}

export async function generateArticlesSitemapXml(): Promise<string> {
  const baseUrl = getSitemapBaseUrl();
  const articles = await prisma.seoContent
    .findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: MAX_URLS_PER_SITEMAP,
      select: { slug: true, locale: true, updatedAt: true },
    })
    .catch(() => []);

  const urls = articles
    .map((article) => {
      const prefix =
        article.locale === "EN"
          ? "/en"
          : article.locale === "ES"
            ? "/es"
            : "/pt-br";
      return `  <url>\n    <loc>${escapeXml(
        `${baseUrl}${prefix}/blog/${encodeURIComponent(article.slug)}`
      )}</loc>\n    <lastmod>${article.updatedAt.toISOString()}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  await recordSitemapStatus({
    name: "articles",
    urlPath: "/sitemaps/articles.xml",
    urlCount: articles.length,
    xml,
  });
  return xml;
}

export async function generateImagesSitemapXml(): Promise<string> {
  const baseUrl = getSitemapBaseUrl();
  const lives = await prisma.live
    .findMany({
      where: { status: "PUBLISHED" },
      orderBy: { updatedAt: "desc" },
      take: MAX_URLS_PER_SITEMAP,
      select: { slug: true, title: true, coverImageUrl: true },
    })
    .catch(() => []);

  const urls = lives
    .filter((l) => l.coverImageUrl)
    .map((live) => {
      const imgLoc = live.coverImageUrl.startsWith("http")
        ? live.coverImageUrl
        : `${baseUrl}${live.coverImageUrl.startsWith("/") ? "" : "/"}${live.coverImageUrl}`;
      return `  <url>\n    <loc>${escapeXml(
        `${baseUrl}/lives/${encodeURIComponent(live.slug)}`
      )}</loc>\n    <image:image>\n      <image:loc>${escapeXml(
        imgLoc
      )}</image:loc>\n      <image:title>${escapeXml(
        live.title
      )}</image:title>\n    </image:image>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>`;
  await recordSitemapStatus({
    name: "images",
    urlPath: "/sitemaps/images.xml",
    urlCount: lives.length,
    xml,
  });
  return xml;
}
