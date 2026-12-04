import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  neutral: "bg-linen text-ink-soft",
  sage: "bg-sage-light text-forest",
  gold: "bg-gold-soft text-walnut",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  forest: "bg-forest text-on-forest",
};

export type BadgeTone = keyof typeof tones;

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A word or two about something. Never the only way to tell: it is always a word, not just a colour. */
export function Badge({ tone = "neutral", icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-sm font-medium whitespace-nowrap [&_svg]:size-4.5",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
