import Link from "next/link";
import { ShieldCheck, Sparkles, Play, Mail, Clock } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-[#0E0A1C] text-white">
      {/* Linha superior vibrante em degradê */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#4F46E5] via-[#8B5CF6] to-[#D946EF]"
      />

      {/* Brilhos ambientais sutis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 60% 50% at 10% 20%, rgba(139, 92, 246, 0.22), transparent 65%)",
            "radial-gradient(ellipse 55% 50% at 90% 80%, rgba(217, 70, 239, 0.16), transparent 65%)",
            "radial-gradient(circle at 50% 0%, rgba(79, 70, 229, 0.16), transparent 60%)",
          ].join(", "),
        }}
      />

      <div className="relative mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Logo size="sm" variant="dark" />

            <p className="text-sm leading-relaxed text-white/75">
              Plataforma premium de descoberta, prévia e assinatura individual de
              transmissões ao vivo destinadas exclusivamente a adultos (18+).
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/35 bg-[#8B5CF6]/15 px-3 py-1.5 text-xs font-semibold text-[#E9D5FF] backdrop-blur-xs">
                <ShieldCheck className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
                <span>Conteúdo Restrito 18+ • Shield</span>
              </div>

              <Link
                href="/ao-vivo"
                className="lf-btn-watch inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white"
              >
                <Play className="h-3 w-3 fill-white" aria-hidden="true" />
                <span>Ver Ao Vivo</span>
              </Link>
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 font-[family-name:var(--font-poppins)] text-sm font-semibold uppercase tracking-wider text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Plataforma
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="/lives"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Catálogo de Lives
                </Link>
              </li>
              <li>
                <Link
                  href="/categorias"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Categorias
                </Link>
              </li>
              <li>
                <Link
                  href="/minhas-lives"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Minhas Assinaturas
                </Link>
              </li>
              <li>
                <Link
                  href="/minha-conta"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Minha Conta
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-poppins)] text-sm font-semibold uppercase tracking-wider text-[#C4B5FD]">
              Legal & LGPD
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="/termos"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link
                  href="/termos#reembolso"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Política de Reembolso
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade#cookies"
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Política de Cookies
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-poppins)] text-sm font-semibold uppercase tracking-wider text-[#C4B5FD]">
              Suporte & Contato
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                <span>suporte@livesfans.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                <span>denuncias@livesfans.com</span>
              </li>
              <li className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Atendimento 24h para assinantes</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} LivesFans. Todos os direitos reservados.
            Acesso proibido para menores de 18 anos.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/80">
              PIX • Mercado Pago
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/80">
              Cartão • Stripe
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
