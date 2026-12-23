"use client";

import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { menuArrow, menuButton, pickState, menuPanel, menuRow, menuSign, type Choice } from "@/components/ui";
import { cn } from "@/lib/cn";

/**
 * A filter in the shape every list-opening button has in the app (the same as "With everyone" on the Timeline):
 * a sign, what is chosen, and an arrow. The first choice is "everything"; any other turns it green.
 */
export function FilterButton({
  label,
  icon: Icon,
  options,
  value,
  onChange,
  className,
}: {
  /** What it chooses, for screen readers: "Kind", "Person" */
  label: string;
  icon: LucideIcon;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const chosen = options.find((option) => option.value === value) ?? options[0];
  const inUse = chosen !== options[0];

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div ref={root} className={cn("relative", open && "z-30", className)}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((now) => !now)}
        className={cn(menuButton, pickState(inUse), "w-full max-sm:gap-1! max-sm:pr-2.5! max-sm:pl-3! sm:w-auto")}
      >
        <span className={cn(menuSign, "max-sm:hidden")}>
          <Icon aria-hidden="true" strokeWidth={2} />
        </span>
        {/* On a phone, long or large words take a second line instead of being cut. */}
        <span
          className={cn(
            "text-left max-sm:line-clamp-2 max-sm:leading-tight max-sm:whitespace-normal sm:truncate",
            inUse && "font-medium",
          )}
        >
          <span className="sr-only">{label}: </span>
          {chosen.label}
        </span>
        <ChevronDown aria-hidden="true" className={cn(menuArrow, "ml-auto", open && "rotate-180")} />
      </button>
      {open && (
        <ul className={cn(menuPanel, "top-full right-0 w-full min-w-full sm:w-max sm:min-w-64")}>
          {options.map((option) => {
            const here = option.value === value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  aria-current={here ? "true" : undefined}
                  onClick={() => choose(option.value)}
                  className={cn(menuRow, "justify-between")}
                >
                  {option.label}
                  {here && <Check aria-hidden="true" strokeWidth={2.5} className="size-5 shrink-0 text-forest" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
