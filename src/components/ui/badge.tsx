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

/**
 * A small gold number beside a place, such as the letters waiting or the notifications unread.
 * The digits are trimmed to their own height (text-box), so they sit exactly in the middle of the circle.
 */
export function CountBadge({ count, className }: { count: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[max(0.8125rem,11px)] font-semibold text-forest-deep lining-nums",
        className,
      )}
    >
      <span className="block leading-none [text-box:trim-both_cap_alphabetic]">{count}</span>
    </span>
  );
}
