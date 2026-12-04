import Image from "next/image";
import { platform } from "@/config/platform";
import { cn } from "@/lib/cn";

/** The name of the platform. Takes everything from src/config/platform.ts. */
export function Wordmark({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const { name, logo, showMark } = platform;
  if (logo) {
    return (
      <Image
        src={tone === "dark" ? logo.onDark : logo.onLight}
        alt={name}
        width={logo.width}
        height={logo.height}
        className={className}
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 font-display text-xl font-medium whitespace-nowrap",
        tone === "dark" ? "text-on-forest" : "text-forest",
        className,
      )}
    >
      {showMark && <RingMark />}
      {name}
    </span>
  );
}

/** The rings of a tree. */
export function RingMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" fill="none" strokeWidth="1.3" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <ellipse cx="15" cy="15" rx="13.5" ry="13" className="stroke-gold" />
      <ellipse cx="14" cy="15.5" rx="9" ry="8.6" className="stroke-sage" />
      <ellipse cx="13.4" cy="15.8" rx="4.4" ry="4.1" className="stroke-current" />
    </svg>
  );
}
