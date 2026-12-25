import type { MetadataRoute } from "next";
import { CANONICAL_BASE_URL, PRIVATE_NOINDEX_PREFIXES } from "@/modules/seo/constants";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? CANONICAL_BASE_URL).replace(
    /\/+$/,
    ""
  );

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_NOINDEX_PREFIXES.map((prefix) => `${prefix}`),
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
