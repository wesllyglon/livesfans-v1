import Link from "next/link";
import { Globe } from "lucide-react";
import { SUPPORTED_LOCALES } from "@/modules/seo/constants";
import { SEO_DICTIONARIES } from "@/modules/seo/dictionaries";
import type { SupportedLocale } from "@/modules/seo/types";

interface LanguageSwitcherProps {
  currentLocale: SupportedLocale;
  alternatesByLocale: Partial<Record<SupportedLocale, string>>;
}

export function LanguageSwitcher({
  currentLocale,
  alternatesByLocale,
}: LanguageSwitcherProps) {
  return (
    <nav
      aria-label="Seletor de idiomas"
      className="inline-flex items-center gap-1 rounded-full border border-[#EAE7F1] bg-[#F8F7FC] px-2.5 py-1 text-xs"
    >
      <Globe className="h-3.5 w-3.5 text-[#8B5CF6]" aria-hidden="true" />
      {SUPPORTED_LOCALES.map((loc) => {
        const href = alternatesByLocale[loc];
        if (!href) return null;
        const active = loc === currentLocale;
        const shortLabel =
          loc === "pt-BR" ? "PT" : loc === "en" ? "EN" : "ES";

        return (
          <Link
            key={loc}
            href={href}
            hrefLang={loc}
            aria-label={SEO_DICTIONARIES[loc].localeLabel}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-2 py-0.5 font-semibold transition-colors ${
              active
                ? "bg-[#8B5CF6] text-white"
                : "text-[#777386] hover:text-[#6D28D9]"
            }`}
          >
            {shortLabel}
          </Link>
        );
      })}
    </nav>
  );
}
