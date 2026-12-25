import { BadgeCheck } from "lucide-react";

type VerifiedBadgeSize = "xs" | "sm" | "md";

interface VerifiedBadgeProps {
  size?: VerifiedBadgeSize;
  label?: string;
  showText?: boolean;
  className?: string;
}

const sizeClasses: Record<VerifiedBadgeSize, string> = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
};

export function VerifiedBadge({
  size = "sm",
  label = "Criadora verificada",
  showText = false,
  className = "",
}: VerifiedBadgeProps) {
  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex shrink-0 items-center gap-1 ${className}`}
    >
      <BadgeCheck
        className={`${sizeClasses[size]} shrink-0 fill-[#0EA5E9] text-white`}
        aria-hidden="true"
      />
      {showText && (
        <span className="text-xs font-semibold text-[#0284C7]">
          Verificada
        </span>
      )}
    </span>
  );
}
