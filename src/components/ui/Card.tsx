import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
}

export function Card({
  children,
  interactive = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#EAE7F1] bg-white shadow-[var(--lf-shadow-card)] ${
        interactive
          ? "transition-all duration-300 hover:-translate-y-1 hover:border-[#A78BFA] hover:shadow-[var(--lf-shadow-card-hover)]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
