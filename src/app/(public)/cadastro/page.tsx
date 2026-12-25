"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthPageShell } from "@/components/auth/AuthPageShell";

export default function CadastroPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          birthDate,
          password,
          termsAccepted,
          privacyAccepted,
          ageConfirmed,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const firstIssue = data?.issues?.[0]?.message;
        setError(firstIssue ?? data?.error ?? "Falha ao concluir o cadastro.");
        return;
      }

      setSuccess("Conta criada com sucesso! Redirecionando para o login...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch {
      setError("Erro de conexão ao enviar o cadastro.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthPageShell maxWidth="lg">
        <div className="mb-6 space-y-1.5 text-center">
          <div className="mb-4 flex justify-center">
            <Logo size="md" />
          </div>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421]">
            Criar Conta 18+
          </h1>
          <p className="text-sm text-[#777386]">
            Cadastro exclusivo para maiores de 18 anos com proteção LGPD.
          </p>
        </div>

        {error && (
          <div className="mb-5">
            <AlertBanner variant="error">{error}</AlertBanner>
          </div>
        )}
        {success && (
          <div className="mb-5">
            <AlertBanner variant="success">{success}</AlertBanner>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-[#171421]"
            >
              Nome completo
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#EAE7F1] bg-white px-4 text-base text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-[#171421]"
            >
              E-mail
            </label>
            <input
              id="register-email"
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
            <label
              htmlFor="register-birthdate"
              className="block text-sm font-medium text-[#171421]"
            >
              Data de nascimento (18+)
            </label>
            <input
              id="register-birthdate"
              name="birthDate"
              type="date"
              autoComplete="bday"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#EAE7F1] bg-white px-4 text-base text-[#171421] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-[#171421]"
            >
              Senha
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                aria-describedby="password-rules"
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
            <p id="password-rules" className="text-xs text-[#777386]">
              Mínimo 8 caracteres, com letra maiúscula, minúscula e número.
            </p>
          </div>

          <fieldset className="space-y-3 rounded-xl border border-[#EAE7F1] bg-[#F8F7FC] p-4">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-[#6D28D9]">
              Consentimentos Obrigatórios
            </legend>

            <label className="flex items-start gap-2.5 text-sm text-[#171421] cursor-pointer">
              <input
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                required
                className="mt-1 h-4 w-4 accent-[#8B5CF6]"
              />
              <span>
                Declaro ter <strong>18 anos ou mais</strong> e estar ciente de
                que a plataforma exibe conteúdo adulto.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-sm text-[#171421] cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                required
                className="mt-1 h-4 w-4 accent-[#8B5CF6]"
              />
              <span>
                Li e aceito os{" "}
                <Link
                  href="/termos"
                  className="font-semibold text-[#8B5CF6] underline"
                >
                  Termos de Uso
                </Link>
                .
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-sm text-[#171421] cursor-pointer">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                required
                className="mt-1 h-4 w-4 accent-[#8B5CF6]"
              />
              <span>
                Li e concordo com a{" "}
                <Link
                  href="/privacidade"
                  className="font-semibold text-[#8B5CF6] underline"
                >
                  Política de Privacidade (LGPD)
                </Link>
                .
              </span>
            </label>
          </fieldset>

          <div className="relative">
            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              className="w-full"
            >
              Criar Conta
            </Button>
            <Image
              src="/images/bonus-100-badge.png"
              alt=""
              width={1547}
              height={404}
              aria-hidden="true"
              className="lf-gift-wiggle pointer-events-none absolute -top-3 -right-2 z-10 h-6 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
            />
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-[#777386]">
          Já possui conta?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#8B5CF6] hover:text-[#6D28D9]"
          >
            Fazer login
          </Link>
        </p>
    </AuthPageShell>
  );
}
