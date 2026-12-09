import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "quiet";
export type ButtonSize = "sm" | "md";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 font-sans font-medium rounded-[var(--radius-2)] transition-[opacity,transform,background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-in)] active:translate-y-[0.5px] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 select-none cursor-pointer";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-oxblood text-bg border border-oxblood hover:opacity-90",
  secondary: "bg-transparent text-ink border border-ink hover:bg-surface",
  quiet:
    "bg-transparent text-oxblood border border-transparent underline-offset-4 decoration-1 hover:underline",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-8 px-3 py-1.5 text-[0.8125rem] leading-[1.3]",
  md: "min-h-10 px-4 py-2 text-[0.9375rem] leading-[1.4]",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className = "",
}: ButtonStyleOptions = {}): string {
  const quietPadding = variant === "quiet" ? "px-1.5" : "";
  return [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    quietPadding,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  arrow = false,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      <span>{loading ? "Working…" : children}</span>
      {arrow && !loading ? <span aria-hidden="true">→</span> : null}
    </button>
  );
}
