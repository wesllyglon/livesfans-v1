"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthPageShell } from "@/components/auth/AuthPageShell";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("E-mail ou senha inválidos, ou conta suspensa.");
        return;
      }

      router.push("/minha-conta");
      router.refresh();
    } catch {
      setError("Erro ao autenticar. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthPageShell maxWidth="md">
        <div className="mb-6 space-y-1.5 text-center">
          <div className="mb-4 flex justify-center">
            <Logo size="md" />
          </div>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
            Entrar no LivesFans
          </h1>
          <p className="text-sm text-[#777386]">
            Acesse suas transmissões assinadas e prévias exclusivas.
          </p>
        </div>

        {error && (
          <div className="mb-5">
            <AlertBanner variant="error">{error}</AlertBanner>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[#171421]"
            >
              E-mail
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#EAE7F1] bg-white px-4 text-base text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#171421]"
              >
                Senha
              </label>
              <Link
                href="/login?recuperar=1"
                className="text-xs font-medium text-[#8B5CF6] hover:text-[#6D28D9]"
              >
                Esqueceu a senha?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#EAE7F1] bg-white pl-4 pr-12 text-base text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#777386] hover:text-[#171421] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            className="w-full"
          >
            Entrar
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[#777386]">
          <span className="h-px flex-1 bg-[#EAE7F1]" />
          <span>ou</span>
          <span className="h-px flex-1 bg-[#EAE7F1]" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => signIn("google", { callbackUrl: "/minha-conta" })}
        >
          Continuar com Google
        </Button>

        <p className="mt-6 text-center text-sm text-[#777386]">
          Ainda não tem conta?{" "}
          <Link
            href="/cadastro"
            className="font-semibold text-[#8B5CF6] hover:text-[#6D28D9]"
          >
            Criar conta 18+
          </Link>
        </p>
    </AuthPageShell>
  );
}
