import { type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-brand-yellow text-brand-black hover:bg-[#f0ba18] focus-visible:ring-brand-yellow border border-transparent font-semibold",
  secondary:
    "bg-surface text-text border border-border hover:bg-page focus-visible:ring-brand-charcoal font-medium",
  danger:
    "bg-brand-red text-brand-white hover:bg-[#c62828] focus-visible:ring-brand-red border border-transparent font-semibold",
  ghost:
    "bg-transparent text-text hover:bg-black/5 focus-visible:ring-brand-charcoal border border-transparent font-medium",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "min-h-[38px] px-3 py-1.5 text-sm rounded-[8px]",
  md: "min-h-[44px] px-5 py-2.5 text-sm sm:text-base rounded-[10px]",
  lg: "min-h-[48px] px-6 py-3 text-base rounded-[12px]",
};

export function Button({
  children,
  isLoading = false,
  loadingText,
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{isLoading && loadingText ? loadingText : children}</span>
    </button>
  );
}
