import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EAE7F1] bg-[#F8F7FC] px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#6D28D9]">
        {icon ?? <Sparkles className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[#171421]">
        {title}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-[#777386]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
