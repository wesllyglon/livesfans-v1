import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showGift?: boolean;
}

export function Logo({
  href = "/",
  size = "md",
  variant = "light",
  showGift = false,
}: LogoProps) {
  const isDark = variant === "dark";
  const heightClass =
    size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
  const giftClass =
    size === "sm"
      ? "-top-2 -right-3 h-5 w-5"
      : size === "lg"
        ? "-top-2.5 -right-4 h-7 w-7"
        : "-top-2 -right-3.5 h-6 w-6";

  return (
    <Link
      href={href}
      className="relative inline-flex items-center group focus-visible:outline-2 focus-visible:outline-[#00AFF0] rounded-lg"
      aria-label="LivesFans — Página inicial"
    >
      <Image
        src={isDark ? "/images/logo-livesfans-dark.png" : "/images/logo-livesfans-light.png"}
        alt="LivesFans"
        width={isDark ? 1863 : 1888}
        height={isDark ? 397 : 403}
        priority
        className={`${heightClass} w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]`}
      />
      {showGift && (
        <Image
          src="/images/gift-badge.png"
          alt=""
          width={1097}
          height={1127}
          aria-hidden="true"
          className={`lf-gift-wiggle pointer-events-none absolute ${giftClass} object-contain drop-shadow-[0_2px_6px_rgba(0,175,240,0.45)]`}
        />
      )}
    </Link>
  );
}
