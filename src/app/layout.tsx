import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";
import { getGlobalSeoSettings } from "@/modules/seo/service";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const global = await getGlobalSeoSettings("pt-BR");
  return {
    ...buildSeoMetadata({
      pathname: "/",
      locale: "pt-BR",
      title: global.defaultTitle,
      description: global.defaultDescription,
      ogImageUrl: global.defaultOgImageUrl,
      robotsIndex: global.robotsDefaultIndex,
      robotsFollow: global.robotsDefaultFollow,
      isAdultContent: global.adultContentMeta,
      siteName: global.siteName,
      twitterHandle: global.twitterHandle,
      canonicalBaseUrl: global.canonicalBaseUrl,
    }),
    title: {
      default: global.defaultTitle,
      template: global.defaultTitleTemplate,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFFFF] text-[#171421]">
        {children}
      </body>
    </html>
  );
}
