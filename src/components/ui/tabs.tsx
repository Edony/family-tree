"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Tab {
  id: string;
  label: string;
  /** How many wait in it, shown beside the label; nothing when none */
  count?: number;
  content: ReactNode;
}

interface TabsProps {
  /** What the tabs choose between, for screen readers */
  label: string;
  tabs: Tab[];
  initial?: string;
  className?: string;
  /** On a phone, the tabs share the width equally */
  even?: boolean;
}

export function Tabs({ label, tabs, initial, className, even }: TabsProps) {
  const base = useId();
  const [active, setActive] = useState(initial ?? tabs[0]?.id);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  function onKeyDown(event: KeyboardEvent) {
    const at = tabs.findIndex((tab) => tab.id === active);
    const target: Record<string, number> = {
      ArrowRight: (at + 1) % tabs.length,
      ArrowLeft: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = tabs[target[event.key] ?? -1];
    if (!next) return;
    event.preventDefault();
    setActive(next.id);
    buttons.current.get(next.id)?.focus();
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-1 relative overflow-x-auto border-b-2 border-line [scrollbar-width:none]"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                if (node) buttons.current.set(tab.id, node);
                else buttons.current.delete(tab.id);
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={(event) => {
                setActive(tab.id);
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
              }}
              className={cn(
                "min-h-13 shrink-0 rounded-t-md border-b-4 px-5 py-2 whitespace-nowrap transition-colors focus-visible:-outline-offset-3",
                even && "max-sm:flex-1 max-sm:px-3",
                selected
                  ? "border-gold font-semibold text-forest"
                  : "border-transparent text-ink-soft hover:border-line hover:text-ink",
              )}
            >
              {tab.label}
              {!!tab.count && (
                <span
                  className={cn(
                    "ml-2 inline-grid min-w-6 place-items-center rounded-full px-1.5 text-sm leading-6 font-semibold lining-nums",
                    selected ? "bg-gold text-forest-deep" : "bg-linen text-ink-soft",
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={tab.id !== active}
          tabIndex={0}
          className="pt-6"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
