import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type Variant = "primary" | "secondary" | "quiet" | "danger";
type Size = "md" | "sm";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-brand-ink hover:bg-brand-hover",
  secondary: "bg-surface text-ink border border-line-strong hover:bg-surface-sunk",
  quiet: "text-brand hover:bg-brand-soft",
  danger: "bg-surface text-danger border border-danger-line hover:bg-danger-soft",
};

// md keeps a 44px tap target; sm is for dense rows on larger screens.
const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-base gap-2",
  sm: "min-h-9 px-3 text-sm gap-1.5",
};

/** Class string for a button look, also used on <a> elements styled as buttons. */
export function buttonStyles(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-control font-semibold transition-colors",
    "disabled:cursor-not-allowed disabled:border disabled:border-line disabled:bg-surface-sunk disabled:text-ink-faint disabled:shadow-none",
    "[&_svg]:size-[1.1em] [&_svg]:shrink-0",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...rest }: Props) {
  return <button type={type} className={buttonStyles(variant, size, className)} {...rest} />;
}
