import { NextResponse } from "next/server";
import { generateLivesSitemapXml } from "@/modules/seo/sitemap-service";

export async function GET() {
  const xml = await generateLivesSitemapXml();
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=1800",
    },
  });
}
