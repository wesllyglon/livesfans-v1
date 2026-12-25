import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#00AFF0] to-[#008CCF] text-white shadow-md shadow-[#00AFF0]/25 hover:from-[#009CE0] hover:to-[#007BB8] hover:shadow-lg hover:shadow-[#00AFF0]/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
  secondary:
    "bg-[#E6F7FE] text-[#008CCF] hover:bg-[#CCF0FD] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
  outline:
    "border border-[#EAE7F1] bg-white text-[#171421] shadow-xs hover:border-[#00AFF0] hover:bg-[#F2FBFF] hover:text-[#008CCF] hover:-translate-y-0.5 active:translate-y-0",
  ghost:
    "bg-transparent text-[#777386] hover:bg-[#E6F7FE]/70 hover:text-[#008CCF]",
  danger:
    "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/20 hover:from-red-700 hover:to-rose-700 hover:-translate-y-0.5 active:scale-[0.98]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-lg",
  md: "min-h-11 px-5 text-sm rounded-xl",
  lg: "min-h-12 px-6 text-base rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      className = "",
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
