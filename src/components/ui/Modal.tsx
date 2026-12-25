"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  closeOnBackdrop?: boolean;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  closeOnBackdrop = true,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...(closeOnBackdrop ? { closedby: "any" } : { closedby: "closerequest" })}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
      className="m-auto w-[min(92vw,32rem)] rounded-2xl border border-[#EAE7F1] bg-white p-0 text-[#171421] shadow-2xl open:animate-in open:fade-in open:zoom-in-95"
    >
      <div className="flex items-center justify-between border-b border-[#EAE7F1] px-6 py-4">
        <h1
          id={titleId}
          className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]"
        >
          {title}
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#777386] transition-colors hover:bg-[#F8F7FC] hover:text-[#171421] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
