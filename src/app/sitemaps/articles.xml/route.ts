import { NextResponse } from "next/server";
import { generateArticlesSitemapXml } from "@/modules/seo/sitemap-service";

export async function GET() {
  const xml = await generateArticlesSitemapXml();
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
