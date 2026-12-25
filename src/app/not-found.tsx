import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F7FC] px-4 text-center">
      <Logo href="/" size="md" />
      <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
        Erro 404
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421] sm:text-4xl">
        Página não encontrada
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#777386]">
        O endereço acessado pode ter sido removido, alterado ou estar
        temporariamente indisponível.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Voltar ao Início</span>
        </Link>
        <Link
          href="/lives"
          className="inline-flex items-center gap-2 rounded-xl border border-[#EAE7F1] bg-white px-5 py-2.5 text-sm font-semibold text-[#171421] transition-colors hover:border-[#A78BFA] hover:text-[#6D28D9]"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Explorar Lives</span>
        </Link>
      </div>
    </div>
  );
}
