import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

interface AuthPageShellProps {
  children: ReactNode;
  maxWidth?: "md" | "lg";
}

export function AuthPageShell({
  children,
  maxWidth = "md",
}: AuthPageShellProps) {
  const widthClass = maxWidth === "lg" ? "max-w-lg" : "max-w-md";

  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden bg-[#0B0914] px-4 py-12 sm:py-16">
      {/* Fundo atmosférico temático de plataforma de lives premium */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 75% 55% at 15% 15%, rgba(109, 40, 217, 0.28), transparent 60%)",
            "radial-gradient(ellipse 70% 55% at 85% 85%, rgba(168, 85, 247, 0.22), transparent 60%)",
            "radial-gradient(circle at 50% 45%, rgba(79, 70, 229, 0.14), transparent 65%)",
          ].join(", "),
        }}
      />

      {/* Grade sutil de estúdio/palco */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #A78BFA 1px, transparent 1px), linear-gradient(to bottom, #A78BFA 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Container do quadro com degradê preto bem suave em volta */}
      <div className={`relative z-10 w-full ${widthClass}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-b from-black/35 via-black/65 to-black/80 blur-2xl"
        />

        <div className="relative rounded-[1.35rem] bg-gradient-to-b from-white/15 via-black/35 to-black/75 p-[1px] shadow-[0_24px_70px_-12px_rgba(0,0,0,0.85),0_0_45px_-16px_rgba(139,92,246,0.35)]">
          <Card className="border-0 bg-white/98 p-6 backdrop-blur-md sm:p-8">
            {children}
          </Card>
        </div>
      </div>
    </section>
  );
}
