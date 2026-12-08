import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** One part of Account settings, on its own card. */
export function Section({
  id,
  title,
  text,
  children,
  className,
}: {
  id: string;
  title: string;
  text?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-24 rounded-xl bg-paper p-6 ring-1 ring-line sm:p-8", className)}
    >
      <h2 id={`${id}-title`} className="text-[1.75rem] text-ink">
        {title}
      </h2>
      {text && <p className="mt-1 text-pretty text-ink-soft">{text}</p>}
      {children}
    </section>
  );
}

/** On or off, with the whole row to tap. */
export function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-tap w-full cursor-pointer items-center justify-between gap-4 py-2 text-left text-lg text-ink"
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          "relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors",
          on ? "border-forest bg-forest" : "border-line-strong bg-linen",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-6 rounded-full bg-paper shadow-sm transition-transform",
            on && "translate-x-6",
          )}
        />
      </span>
    </button>
  );
}
