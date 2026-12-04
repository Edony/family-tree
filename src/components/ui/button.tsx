import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Spinner } from "./loading";

export type ButtonVariant = "primary" | "gold" | "outline" | "quiet" | "danger";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-full text-center font-medium transition-colors " +
  "[&_svg]:size-5 [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-forest text-on-forest hover:bg-forest-deep",
  gold: "bg-gold text-forest-deep hover:bg-gold-bright",
  outline: "border-2 border-line-strong bg-paper text-forest hover:border-forest hover:bg-ivory",
  quiet: "text-forest underline decoration-gold decoration-2 underline-offset-8 hover:decoration-forest",
  danger: "bg-danger text-paper hover:bg-walnut",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-13 px-7 py-2.5 text-base",
  lg: "min-h-15 px-9 py-3 text-lg",
};

const disabledLook =
  "disabled:border-transparent disabled:bg-linen disabled:text-ink-faint disabled:no-underline disabled:hover:bg-linen";

interface Look {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

function look({ variant = "primary", size = "md", className }: Look): string {
  return cn(base, variants[variant], sizes[size], variant === "quiet" && "px-2", className);
}

interface ButtonProps extends Look, Omit<ComponentProps<"button">, "className"> {
  /** Shows a spinner and ignores clicks; the label stays readable. */
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant, size, className, loading, icon, children, onClick, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      type={loading ? "button" : type}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? undefined : onClick}
      className={cn(look({ variant, size, className }), disabledLook, loading && "cursor-progress")}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends Look, Omit<ComponentProps<typeof Link>, "className"> {
  icon?: ReactNode;
}

/** Looks like a button, goes to a page. */
export function ButtonLink({ variant, size, className, icon, children, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={look({ variant, size, className })}>
      {icon}
      {children}
    </Link>
  );
}

interface IconButtonProps extends Omit<ComponentProps<"button">, "children" | "aria-label"> {
  /** Said aloud by screen readers, since there is no visible word */
  label: string;
  /** "dark" for use on forest green or red */
  tone?: "light" | "dark";
  children: ReactNode;
}

export function IconButton({ label, tone = "light", className, children, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-colors disabled:text-ink-faint [&_svg]:size-6",
        tone === "dark" ? "text-on-forest hover:bg-forest-deep" : "text-ink-soft hover:bg-linen hover:text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}
