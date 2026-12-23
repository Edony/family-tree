"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { Section } from "./section";
import { TEXT_SIZE_KEY } from "./text-size-script";

const sizes = [
  { id: "standard", label: "Standard", sample: "text-xl" },
  { id: "larger", label: "Larger", sample: "text-2xl" },
  { id: "largest", label: "Largest", sample: "text-[2.4rem]" },
] as const;
type Size = (typeof sizes)[number]["id"];

const listeners = new Set<() => void>();
function subscribe(changed: () => void) {
  listeners.add(changed);
  return () => listeners.delete(changed);
}
const current = (): Size => (document.documentElement.dataset.text as Size | undefined) ?? "standard";

function choose(size: Size) {
  const root = document.documentElement;
  if (size === "standard") delete root.dataset.text;
  else root.dataset.text = size;
  try {
    if (size === "standard") localStorage.removeItem(TEXT_SIZE_KEY);
    else localStorage.setItem(TEXT_SIZE_KEY, size);
  } catch {}
  listeners.forEach((changed) => changed());
}

/** Three sizes side by side, each showing how big the words become. A tap is enough: nothing to save. */
export function TextSize() {
  const chosen = useSyncExternalStore(subscribe, current, () => "standard");
  return (
    <Section id="text-size" title="Text size" text="Make the words bigger. It changes at once, on this device.">
      <fieldset className="@container mt-6">
        <legend className="sr-only">Text size</legend>
        {/* Under each other where three would leave too little room for the words. */}
        <div className="grid gap-3 sm:@2xs:grid-cols-3">
          {sizes.map(({ id, label, sample }) => (
            <label
              key={id}
              className={cn(
                "group grid min-h-32 cursor-pointer place-items-center content-center gap-2 rounded-xl border-2 px-1 py-4 text-center transition-colors",
                "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-forest",
                chosen === id ? "border-forest bg-sage-light" : "border-line-strong bg-paper hover:bg-sage-light/25",
              )}
            >
              <input
                type="radio"
                name="text-size"
                value={id}
                checked={chosen === id}
                onChange={() => choose(id)}
                className="sr-only"
              />
              <span aria-hidden="true" className={cn("font-display leading-none text-forest", sample)}>
                Aa
              </span>
              <span className={cn("font-medium", chosen === id ? "text-forest" : "text-ink group-hover:text-forest")}>
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </Section>
  );
}
