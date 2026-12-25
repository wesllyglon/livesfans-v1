import { NextResponse, type NextRequest } from "next/server";
import { CANONICAL_BASE_URL } from "@/modules/seo/constants";
import {
  buildHreflangLanguages,
  buildSectionAlternates,
  getLocalizedPath,
  parseUrlLocaleSegment,
  type LocalizedSectionKey,
} from "@/modules/seo/i18n";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ locale: string }> }
) {
  const { locale: rawParam } = await context.params;
  const cleanSegment = rawParam.replace(/\.xml$/i, "");
  const locale = parseUrlLocaleSegment(cleanSegment);

  if (!locale) {
    return NextResponse.json({ error: "Sitemap locale not found." }, { status: 404 });
  }

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? CANONICAL_BASE_URL).replace(
    /\/+$/,
    ""
  );
  const lastMod = new Date().toISOString();
  const sections: LocalizedSectionKey[] = [
    "home",
    "lives",
    "categories",
    "creators",
  ];

  const urlsXml = sections
    .map((section) => {
      const loc = `${baseUrl}${getLocalizedPath(locale, section)}`;
      const alternates = buildHreflangLanguages(
        buildSectionAlternates(section),
        baseUrl
      );
      const linksXml = Object.entries(alternates)
        .map(
          ([hreflang, href]) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(
              hreflang
            )}" href="${escapeXml(href)}" />`
        )
        .join("\n");

      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastMod}</lastmod>\n${linksXml}\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlsXml}\n</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
