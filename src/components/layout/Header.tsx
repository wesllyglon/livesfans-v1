"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Search, Menu, X, Flame, Library, User } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Dropdown } from "@/components/ui/Dropdown";
import { Button } from "@/components/ui/Button";
import { LIVE_SUBCATEGORIES } from "@/modules/external-lives/categories";

interface HeaderProps {
  isAuthenticated?: boolean;
  userName?: string | null;
  categories?: Array<{ name: string; slug: string }>;
}

const defaultCategories = LIVE_SUBCATEGORIES.map((c) => ({
  name: c.name,
  slug: c.slug,
}));

export function Header({
  isAuthenticated = false,
  userName = null,
  categories = defaultCategories,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E0A1C]/95 text-white backdrop-blur-md">
      {/* Brilho ambiental sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 45% 120% at 10% 50%, rgba(139, 92, 246, 0.2), transparent 70%)",
            "radial-gradient(ellipse 45% 120% at 90% 50%, rgba(217, 70, 239, 0.14), transparent 70%)",
          ].join(", "),
        }}
      />

      <div className="relative mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Logo variant="dark" showGift />

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1.5 lg:flex"
          >
            <Link
              href="/ao-vivo"
              className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/20 px-3 py-1.5 text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/30 hover:text-white"
            >
              <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
              <span>Ao Vivo</span>
            </Link>

            <Link
              href="/lives?destaque=true"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Flame className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
              <span>Destaques</span>
            </Link>

            <Dropdown
              label="Categorias"
              align="left"
              variant="dark"
              items={categories.map((cat) => ({
                label: cat.name,
                href: `/categorias?slug=${encodeURIComponent(cat.slug)}`,
              }))}
            />

            <Link
              href="/lives"
              className="rounded-xl px-3 py-2 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              Explorar Lives
            </Link>
          </nav>
        </div>

        {/* Busca semântica */}
        <search className="hidden flex-1 max-w-md md:block">
          <form action="/lives" method="GET" className="relative">
            <label htmlFor="header-search" className="sr-only">
              Buscar transmissões ao vivo
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55"
              aria-hidden="true"
            />
            <input
              id="header-search"
              name="q"
              type="search"
              placeholder="Buscar lives, categorias ou tags..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="h-10 w-full rounded-xl border border-white/15 bg-white/10 pl-10 pr-4 text-sm text-white placeholder:text-white/55 transition-colors focus:border-[#A78BFA] focus:bg-white/15 focus:outline-none"
            />
          </form>
        </search>

        {/* Ações do usuário */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/minhas-lives"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Library className="h-4 w-4" aria-hidden="true" />
            <span>Biblioteca</span>
          </Link>

          {isAuthenticated ? (
            <Link href="/minha-conta">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
              >
                {userName ?? "Minha Conta"}
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="!text-white/85 hover:!bg-white/10 hover:!text-white"
                >
                  Entrar
                </Button>
              </Link>
              <Link href="/cadastro" className="relative inline-flex">
                <Button
                  variant="primary"
                  size="sm"
                  className="lf-btn-watch !rounded-full !border-0 px-4 font-bold"
                >
                  Criar Conta 18+
                </Button>
                <Image
                  src="/images/bonus-100-badge.png"
                  alt=""
                  width={1547}
                  height={404}
                  aria-hidden="true"
                  className="lf-gift-wiggle pointer-events-none absolute -top-2.5 -right-2.5 z-10 h-5 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                />
              </Link>
            </>
          )}
        </div>

        {/* Botão Menu Mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white lg:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Linha inferior vibrante em degradê */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#4F46E5] via-[#8B5CF6] to-[#D946EF]"
      />

      {/* Gaveta Mobile */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0E0A1C] px-4 py-4 lg:hidden">
          <search className="mb-4 md:hidden">
            <form action="/lives" method="GET" className="relative">
              <label htmlFor="mobile-search" className="sr-only">
                Buscar transmissões
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55"
                aria-hidden="true"
              />
              <input
                id="mobile-search"
                name="q"
                type="search"
                placeholder="Buscar lives..."
                className="min-h-11 w-full rounded-xl border border-white/15 bg-white/10 pl-10 pr-4 text-base text-white placeholder:text-white/55"
              />
            </form>
          </search>

          <nav aria-label="Menu móvel" className="flex flex-col gap-1">
            <Link
              href="/ao-vivo"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-red-400/30 bg-red-500/20 px-3 py-2.5 text-sm font-semibold text-red-200"
            >
              Ao Vivo Agora
            </Link>
            <Link
              href="/lives?destaque=true"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              Lives em Destaque
            </Link>
            <Link
              href="/lives"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              Explorar Catálogo
            </Link>
            <Link
              href="/categorias"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              Categorias
            </Link>
            <Link
              href="/minhas-lives"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              Biblioteca de Lives
            </Link>
            <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
              {isAuthenticated ? (
                <Link href="/minha-conta" className="flex-1">
                  <Button variant="secondary" className="w-full">
                    Minha Conta
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login" className="flex-1">
                    <Button
                      variant="outline"
                      className="w-full !border-white/20 !bg-white/10 !text-white hover:!bg-white/15"
                    >
                      Entrar
                    </Button>
                  </Link>
                  <Link href="/cadastro" className="relative flex-1">
                    <Button
                      variant="primary"
                      className="lf-btn-watch w-full !rounded-full !border-0 font-bold"
                    >
                      Cadastro 18+
                    </Button>
                    <Image
                      src="/images/bonus-100-badge.png"
                      alt=""
                      width={1547}
                      height={404}
                      aria-hidden="true"
                      className="lf-gift-wiggle pointer-events-none absolute -top-2.5 -right-1.5 z-10 h-5 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                    />
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
