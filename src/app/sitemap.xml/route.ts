import { NextResponse } from "next/server";
import { generateSitemapIndexXml } from "@/modules/seo/sitemap-service";

export async function GET() {
  const xml = await generateSitemapIndexXml();
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
