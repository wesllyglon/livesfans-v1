import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitcher } from "@/components/seo/LanguageSwitcher";
import { SEO_DICTIONARIES } from "@/modules/seo/dictionaries";
import {
  buildSectionAlternates,
  getLocalizedPath,
  parseUrlLocaleSegment,
} from "@/modules/seo/i18n";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale: rawLocale } = await params;
  const locale = parseUrlLocaleSegment(rawLocale);
  if (!locale) {
    notFound();
  }

  const dict = SEO_DICTIONARIES[locale];
  const homeAlternates = buildSectionAlternates("home");

  return (
    <div lang={dict.htmlLang} className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-30 border-b border-[#EAE7F1] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo href={getLocalizedPath(locale, "home")} size="sm" />

          <nav
            aria-label="Navegação internacional"
            className="hidden items-center gap-6 text-sm font-medium text-[#777386] md:flex"
          >
            <Link
              href={getLocalizedPath(locale, "home")}
              className="hover:text-[#6D28D9]"
            >
              {dict.nav.home}
            </Link>
            <Link
              href={getLocalizedPath(locale, "lives")}
              className="hover:text-[#6D28D9]"
            >
              {dict.nav.lives}
            </Link>
            <Link
              href={getLocalizedPath(locale, "categories")}
              className="hover:text-[#6D28D9]"
            >
              {dict.nav.categories}
            </Link>
            <Link
              href={getLocalizedPath(locale, "creators")}
              className="hover:text-[#6D28D9]"
            >
              {dict.nav.creators}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitcher
              currentLocale={locale}
              alternatesByLocale={homeAlternates}
            />
            <Link
              href="/login"
              className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
            >
              {dict.nav.login}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#EAE7F1] bg-[#F8F7FC] py-8 text-xs text-[#777386]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p>{dict.compliance.adultWarning}</p>
          <div className="flex items-center gap-4">
            <Link href="/termos" className="hover:text-[#6D28D9]">
              Termos
            </Link>
            <Link href="/privacidade" className="hover:text-[#6D28D9]">
              Privacidade
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
