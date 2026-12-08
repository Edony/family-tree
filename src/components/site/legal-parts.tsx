"use client";

import { ChevronDown, Printer } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { LegalSection } from "@/content/legal/legal";
import { cn } from "@/lib/cn";
import { BackLink } from "@/features/app-shell/back-link";

/** From Account settings, the way back there. Visitors and the sign-up forms open the page without it. */
export function BackToSettings() {
  return useSearchParams().get("from") === "settings" ? <BackLink href="/settings">Account settings</BackLink> : null;
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-tap cursor-pointer items-center gap-2 rounded-full text-forest underline decoration-gold underline-offset-6 hover:decoration-forest print:hidden [&_svg]:size-5"
    >
      <Printer aria-hidden="true" />
      Print
    </button>
  );
}

/** The section being read: the last heading that has passed the top third of the screen. */
function useReading(ids: string[]): string | undefined {
  const [reading, setReading] = useState<string>();
  useEffect(() => {
    function look() {
      const line = innerHeight / 3;
      let current: string | undefined;
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      setReading(current ?? ids[0]);
    }
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, [ids]);
  return reading;
}

const row =
  "flex min-h-11 items-center gap-3 rounded-md px-3 py-1.5 leading-snug text-ink-soft transition-colors hover:bg-linen hover:text-ink " +
  "aria-[current]:bg-sage-light aria-[current]:font-semibold aria-[current]:text-forest";

/**
 * A short table of contents: beside the text on a computer, staying in sight while it is read,
 * and a list that opens above the text on a phone.
 */
export function Contents({ sections, summary }: { sections: LegalSection[]; summary: boolean }) {
  const entries = [...(summary ? [{ id: "in-short", title: "In short" }] : []), ...sections];
  const [ids] = useState(() => entries.map((entry) => entry.id));
  const reading = useReading(ids);
  const [open, setOpen] = useState(false);

  const list = (onPick?: () => void) => (
    <ol className="grid gap-0.5">
      {entries.map((entry) => {
        const number = sections.indexOf(entry as LegalSection) + 1;
        return (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              onClick={onPick}
              aria-current={entry.id === reading ? "location" : undefined}
              className={row}
            >
              <span className="w-5 shrink-0 text-right text-sm text-walnut lining-nums">
                {number > 0 ? number : ""}
              </span>
              {entry.title}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <nav aria-label="On this page" className="lg:hidden print:hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-tap w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-paper px-4 font-medium text-ink ring-1 ring-line"
        >
          On this page
          <ChevronDown
            aria-hidden="true"
            className={cn("size-5 text-walnut transition-transform", open && "rotate-180")}
          />
        </button>
        {open && <div className="mt-2 rounded-xl bg-paper p-2 ring-1 ring-line">{list(() => setOpen(false))}</div>}
      </nav>
      <nav aria-label="On this page" className="sticky top-8 max-lg:hidden print:hidden">
        {list()}
      </nav>
    </>
  );
}
