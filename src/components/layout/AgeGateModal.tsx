"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";

const AGE_GATE_KEY = "livesfans_age_gate_18";

function hasAcceptedAgeGate(): boolean {
  if (typeof window === "undefined") return true;
  try {
    if (window.localStorage.getItem(AGE_GATE_KEY) === "accepted") {
      return true;
    }
  } catch {
    // Ignora caso storage esteja bloqueado
  }
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${AGE_GATE_KEY}=accepted`));
}

export function AgeGateModal() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);

  const isLegalPage = pathname === "/termos" || pathname === "/privacidade";

  useEffect(() => {
    if (isLegalPage) return;
    if (!hasAcceptedAgeGate()) {
      const timer = setTimeout(() => setOpen(true), 0);
      return () => clearTimeout(timer);
    }
  }, [isLegalPage]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !isLegalPage) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, isLegalPage]);

  function handleAccept() {
    try {
      window.localStorage.setItem(AGE_GATE_KEY, "accepted");
    } catch {
      // Ignora caso storage esteja bloqueado
    }
    document.cookie = `${AGE_GATE_KEY}=accepted; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
    setOpen(false);
  }

  function handleDecline() {
    window.location.replace("https://www.google.com");
  }

  if (isLegalPage) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "none" } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
      }}
      className="m-auto w-[min(92vw,30rem)] rounded-2xl border border-[#EAE7F1] bg-white p-6 text-[#171421] shadow-2xl"
    >
      <div className="space-y-4 text-center">
        <div className="mx-auto flex justify-center">
          <Image
            src="/images/age-gate-18.png"
            alt="18+ Only"
            width={1080}
            height={1066}
            priority
            className="h-20 w-20 object-contain drop-shadow-md"
          />
        </div>

        <div className="inline-flex items-center rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
          CONTEÚDO ADULTO +18
        </div>

        <h1
          id={titleId}
          className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#171421]"
        >
          Verificação de Idade e Termos
        </h1>

        <p className="text-sm leading-relaxed text-[#777386]">
          Este site contém material adulto destinado exclusivamente a maiores de{" "}
          <strong className="text-[#171421]">18 anos</strong>. Ao continuar,
          você declara ter 18 anos ou mais e concorda integralmente com os nossos{" "}
          <Link
            href="/termos"
            className="font-semibold text-[#00AFF0] underline hover:text-[#008CCF]"
          >
            Termos de Uso
          </Link>{" "}
          e{" "}
          <Link
            href="/privacidade"
            className="font-semibold text-[#00AFF0] underline hover:text-[#008CCF]"
          >
            Política de Privacidade
          </Link>
          .
        </p>

        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleDecline}
            className="flex-1"
          >
            Não concordo
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            autoFocus
            onClick={handleAccept}
            className="flex-1"
          >
            Tenho 18+ e Concordo
          </Button>
        </div>
      </div>
    </dialog>
  );
}
