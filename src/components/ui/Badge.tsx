import type { ReactNode } from "react";

type BadgeTone =
  | "primary"
  | "featured"
  | "new"
  | "subscribed"
  | "previewUsed"
  | "neutral";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  primary: "bg-[#EDE9FE] text-[#6D28D9] border-[#A78BFA]/30",
  featured: "bg-[#6D28D9] text-white border-transparent",
  new: "bg-emerald-50 text-emerald-700 border-emerald-200",
  subscribed: "bg-[#8B5CF6] text-white border-transparent",
  previewUsed: "bg-amber-50 text-amber-800 border-amber-200",
  neutral: "bg-[#F8F7FC] text-[#777386] border-[#EAE7F1]",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
