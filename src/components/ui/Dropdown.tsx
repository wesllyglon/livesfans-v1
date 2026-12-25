"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export interface DropdownItem {
  label: string;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
}

interface DropdownProps {
  label: ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  variant?: "light" | "dark";
}

export function Dropdown({
  label,
  items,
  align = "right",
  variant = "light",
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
          variant === "dark"
            ? "border-white/15 bg-white/10 text-white/90 hover:border-[#A78BFA]/60 hover:bg-white/15 hover:text-white"
            : "border-[#EAE7F1] bg-white text-[#171421] hover:border-[#8B5CF6] hover:text-[#6D28D9]"
        }`}
      >
        <span>{label}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${
            variant === "dark" ? "text-white/65" : "text-[#777386]"
          } ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={menuId}
          role="menu"
          className={`absolute z-40 mt-2 min-w-52 rounded-xl border border-[#EAE7F1] bg-white p-1.5 shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {items.map((item) => (
            <li key={item.label} role="none">
              {item.href ? (
                <a
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                    item.danger
                      ? "text-red-600 hover:bg-red-50"
                      : "text-[#171421] hover:bg-[#F8F7FC] hover:text-[#6D28D9]"
                  }`}
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    item.onClick?.();
                    setOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                    item.danger
                      ? "text-red-600 hover:bg-red-50"
                      : "text-[#171421] hover:bg-[#F8F7FC] hover:text-[#6D28D9]"
                  }`}
                >
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
