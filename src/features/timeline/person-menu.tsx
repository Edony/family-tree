"use client";

import { Check, ChevronDown, UsersRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar, menuArrow, menuButton, pickState, menuPanel, menuRow, menuSign } from "@/components/ui";
import type { Person } from "@/data/types";
import { cn } from "@/lib/cn";
import { everyone } from "./timeline-data";

const hrefOf = (person: Person | null) => (person ? `/timeline?person=${person.id}` : "/timeline");

/** "With everyone" or one person: whose years the timeline shows. Each choice is a link, so it can be shared. */
export function PersonMenu({ person }: { person: Person | null }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    }
    function onOutside(event: Event) {
      if (!holder.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  return (
    <div ref={holder} className="relative shrink-0 grow">
      <button
        ref={opener}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => setOpen(!open)}
        className={cn(menuButton, "w-full", pickState(Boolean(person)))}
      >
        {person ? (
          <Avatar name={`${person.firstName} ${person.lastName}`} photo={person.photo} size="xs" decorative />
        ) : (
          <span className={menuSign}>
            <UsersRound aria-hidden="true" strokeWidth={2} />
          </span>
        )}
        <span>
          <span className="text-ink-soft">With </span>
          <span className="font-medium">{person ? person.firstName : "everyone"}</span>
        </span>
        <ChevronDown aria-hidden="true" className={cn(menuArrow, "ml-auto", open && "rotate-180")} />
      </button>
      <div id={`${id}-list`} hidden={!open} className={cn(menuPanel, "top-full right-0 w-72")}>
        <ul>
          {[null, ...everyone].map((choice) => {
            const here = (choice?.id ?? null) === (person?.id ?? null);
            return (
              <li key={choice?.id ?? "everyone"} className={cn(!choice && "mb-1 border-b border-line pb-1")}>
                <Link
                  href={hrefOf(choice)}
                  replace
                  aria-current={here ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  className={menuRow}
                >
                  {choice ? (
                    <Avatar name={`${choice.firstName} ${choice.lastName}`} photo={choice.photo} size="xs" decorative />
                  ) : (
                    <span className={menuSign}>
                      <UsersRound aria-hidden="true" strokeWidth={2} />
                    </span>
                  )}
                  <span className="flex-1">
                    {choice ? `${choice.firstName} ${choice.lastName}` : "The whole family"}
                  </span>
                  {here && <Check aria-hidden="true" strokeWidth={2.5} className="size-5 shrink-0 text-forest" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
