"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

/** The one search box used everywhere: round, like the filter menus beside it, with its words as the hint inside. */
export function SearchBox({
  label,
  value,
  onChange,
  hint,
  className,
}: {
  label: string;
  /** Shorter words inside the box where room is tight; the label is still what screen readers hear */
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={cn("relative block min-w-0", className)}>
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-walnut"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={hint ?? label}
        className="block min-h-tap w-full rounded-full border-2 border-line-strong bg-paper py-2 pr-4 pl-11 text-ink transition-colors placeholder:text-ink-faint hover:border-forest focus-visible:border-forest focus-visible:ring-4 focus-visible:ring-forest/10 focus-visible:outline-none"
      />
    </label>
  );
}
