"use client";

import { ChevronDown, ImagePlus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui";
import type { Memory, Person } from "@/data/types";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { MemoryCard } from "./memory-card";
import { PersonMenu } from "./person-menu";
import {
  allDecades,
  decadeOf,
  memoriesOf,
  personById,
  rowsOf,
  spanInWords,
  yearsByDecade,
  type Row,
} from "./timeline-data";

const page = "mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-14";

/** Reads whose timeline to show from the address: `?person=lucy`, or `?empty=1` for a family with no memories yet. */
export function TimelineFromAddress() {
  const params = useSearchParams();
  if (params.get("empty") === "1") return <EmptyTimeline />;
  const person = personById(params.get("person"));
  return <Timeline key={person?.id ?? "everyone"} person={person} />;
}

/**
 * The family's memories in the order they happened, decade by decade and year by year, like the pages of an album.
 * A bar that stays in view while scrolling jumps to any decade and year, and narrows the album to one person.
 */
export function Timeline({ person }: { person: Person | null }) {
  const rows = useMemo(() => rowsOf(memoriesOf(person)), [person]);
  const years = useMemo(() => yearsByDecade(rows), [rows]);
  const first = rows.find((row) => row.kind === "year")?.year ?? null;
  const [active, setActive] = useState(first);
  const bar = useRef<HTMLDivElement>(null);

  // The year at the top of the page, under the bar, is the one marked in the bar.
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const edge = (bar.current?.getBoundingClientRect().bottom ?? 0) + 40;
      let current = first;
      for (const section of document.querySelectorAll<HTMLElement>("[data-year]")) {
        if (section.getBoundingClientRect().top > edge) break;
        current = Number(section.dataset.year);
      }
      setActive(current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [first]);

  function jumpTo(year: number) {
    const section = document.getElementById(`year-${year}`);
    if (!section) return;
    const under = bar.current?.getBoundingClientRect().bottom ?? 0;
    const calm = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: section.getBoundingClientRect().top + window.scrollY - under - 8,
      behavior: calm ? "smooth" : "auto",
    });
    section.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    setActive(year);
  }

  return (
    <>
      <header className={cn(page, "pt-10 pb-7 lg:pt-16")}>
        <h1 className="text-[clamp(2.75rem,5vw,4.75rem)] leading-[0.98] font-light tracking-[-0.02em] text-balance text-ink">
          {person ? person.firstName : `${spanInWords()} years`}, <em className="text-forest">year by year.</em>
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          {person
            ? `Born ${formatDate(person.birthDate)} in ${person.birthPlace}.`
            : "Every memory in the year it happened."}
        </p>
        <div className="mt-6 sm:hidden">
          <PersonMenu person={person} />
        </div>
      </header>

      <div
        ref={bar}
        data-timeline-bar
        className={cn(
          "sticky top-17 z-10 border-y border-line bg-ivory/95 backdrop-blur-sm lg:top-0",
          first === null && "max-sm:hidden",
        )}
      >
        <div className={cn(page, "flex items-start justify-between gap-6 pt-3 pb-1")}>
          {/* With nothing to jump to, only the way back to the whole family is left. */}
          {first === null ? <span /> : <YearJump years={years} active={active} onJump={jumpTo} />}
          <div className="pt-0.5 max-sm:hidden">
            <PersonMenu person={person} />
          </div>
        </div>
      </div>

      <div className={cn(page, "pb-16")}>
        {first === null ? (
          <NothingWith person={person} />
        ) : (
          rows.map((row) => <TimelineRow key={keyOf(row)} row={row} />)
        )}
      </div>
    </>
  );
}

const keyOf = (row: Row) =>
  row.kind === "year" ? `y${row.year}` : row.kind === "gap" ? `g${row.from}` : `d${row.decade}`;

/**
 * The decades as a row of chips, and under them the years of the decade being read, so any year is one tap away.
 * The year at the top of the page is underlined in gold. On a phone both rows scroll sideways.
 */
function YearJump({
  years,
  active,
  onJump,
}: {
  years: Map<number, number[]>;
  active: number | null;
  onJump: (year: number) => void;
}) {
  const tiles = useRef<HTMLDivElement>(null);
  const open = active === null ? null : decadeOf(active);
  const inOpen = open === null ? [] : (years.get(open) ?? []);

  // On a narrow screen, bring the open decade's tile into view.
  useEffect(() => {
    const strip = tiles.current;
    const tile = strip?.querySelector<HTMLElement>(`[data-decade="${open}"]`);
    if (!strip || !tile) return;
    const left = tile.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + tile.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: Math.max(0, left - 16) });
    }
  }, [open]);

  return (
    <nav aria-label="Jump to a year" className="grid min-w-0 gap-1">
      <div ref={tiles} className="relative -mx-2 flex gap-2 overflow-x-auto px-2 pt-1 pb-1.5 [scrollbar-width:none]">
        {allDecades.map((decade) => {
          const inDecade = years.get(decade);
          return (
            <button
              key={decade}
              type="button"
              data-decade={decade}
              disabled={!inDecade}
              aria-current={open === decade ? "true" : undefined}
              aria-label={inDecade ? `Go to the ${decade}s` : `The ${decade}s, no memories`}
              onClick={() => inDecade && onJump(inDecade[0])}
              className="min-h-11 shrink-0 cursor-pointer rounded-full px-4 text-[1rem] font-medium text-ink-soft ring-1 ring-line transition-colors ring-inset lining-nums tabular-nums hover:bg-linen hover:text-ink disabled:cursor-default disabled:text-ink-soft/40 disabled:ring-line/60 disabled:hover:bg-transparent aria-[current]:bg-forest aria-[current]:text-ivory aria-[current]:ring-forest"
            >
              {decade}s
            </button>
          );
        })}
      </div>
      <ul
        aria-label={open === null ? "Years" : `Years in the ${open}s`}
        className="-mx-2 flex gap-x-1 relative overflow-x-auto px-2 [scrollbar-width:none]"
      >
        {inOpen.map((year) => (
          <li key={year}>
            <button
              type="button"
              aria-current={active === year ? "true" : undefined}
              onClick={() => onJump(year)}
              className="min-h-11 cursor-pointer px-2 font-display text-[1.375rem] text-ink-soft lining-nums underline decoration-transparent decoration-2 underline-offset-8 transition-colors hover:text-ink aria-[current]:text-forest aria-[current]:decoration-gold"
            >
              {year}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TimelineRow({ row }: { row: Row }) {
  if (row.kind === "decade") {
    return (
      <h2
        id={`decade-${row.decade}`}
        className="pt-14 pb-5 text-[clamp(2.25rem,4vw,3rem)] leading-none font-light text-forest italic first:pt-10"
      >
        The {row.decade}s
      </h2>
    );
  }
  if (row.kind === "gap") {
    return (
      <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t border-gold/40 py-6 md:pl-[11.5rem] lg:pl-[13.5rem]">
        <span className="font-display text-[1.375rem] text-walnut italic lining-nums">
          {row.from} – {row.to}
        </span>
        <Link
          href={ADD_MEMORY}
          className="inline-flex min-h-tap items-center font-medium text-forest underline decoration-gold underline-offset-6 hover:decoration-forest"
        >
          Add a memory from these years
        </Link>
      </p>
    );
  }
  return <YearRow year={row.year} memories={row.memories} />;
}

/** A busy year shows its first memories and folds the rest away, so one wedding summer cannot bury the decades. */
const SHOWN = 6;

function YearRow({ year, memories }: { year: number; memories: Memory[] }) {
  const [open, setOpen] = useState(false);
  const section = useRef<HTMLElement>(null);
  // Folding away a single memory would hide less than it saves.
  const folds = memories.length > SHOWN + 1;
  const shown = folds && !open ? memories.slice(0, SHOWN) : memories;
  // A year with one memory gives it room, unless the photo stands upright.
  const alone = memories.length === 1 ? memories[0] : null;
  const wide = !!alone && (!alone.photo || alone.photo.width > alone.photo.height);

  function fold() {
    setOpen(false);
    // Closing from far down the year: go back to its top, so the reader is not left in the next one.
    const top = section.current?.getBoundingClientRect().top ?? 0;
    const under = document.querySelector("[data-timeline-bar]")?.getBoundingClientRect().bottom ?? 0;
    if (top < under) window.scrollTo({ top: top + window.scrollY - under - 8 });
  }

  return (
    <section
      ref={section}
      id={`year-${year}`}
      data-year={year}
      aria-labelledby={`year-${year}-title`}
      className="grid gap-5 border-t border-gold/40 py-9 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[11rem_minmax(0,1fr)] lg:py-11"
    >
      <div>
        <h3
          id={`year-${year}-title`}
          tabIndex={-1}
          className="text-[clamp(2.75rem,4vw,3.375rem)] leading-none font-light text-ink lining-nums outline-none"
        >
          {year}
        </h3>
        {folds && <p className="mt-2 text-ink-soft">{memories.length} memories</p>}
      </div>
      <div>
        <ul id={`year-${year}-memories`} className="grid gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((memory, i) => (
            <li key={memory.id} className={cn(wide && "sm:col-span-2", i >= SHOWN && "motion-safe:animate-rise")}>
              <MemoryCard memory={memory} wide={wide} />
            </li>
          ))}
        </ul>
        {folds && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`year-${year}-memories`}
            onClick={() => (open ? fold() : setOpen(true))}
            className="mt-9 flex min-h-tap w-full cursor-pointer items-center justify-center gap-2.5 border-y border-gold/40 font-medium text-forest transition-colors hover:bg-paper"
          >
            {open ? "Show fewer" : `Show all ${memories.length} memories from ${year}`}
            <ChevronDown
              aria-hidden="true"
              className={cn("size-5 text-walnut transition-transform", open && "rotate-180")}
            />
          </button>
        )}
      </div>
    </section>
  );
}

/** One person with no memories yet. */
function NothingWith({ person }: { person: Person | null }) {
  return (
    <div className="grid justify-items-center gap-6 py-20 text-center">
      <p className="font-display text-[2rem] leading-tight text-balance text-ink-soft italic">
        {person ? `No memories with ${person.firstName} yet.` : "No memories yet."}
      </p>
      <ButtonLink href={ADD_MEMORY}>Add a memory</ButtonLink>
    </div>
  );
}

/** A family with no memories at all: the album is there, its pages still empty. */
function EmptyTimeline() {
  return (
    <div className={cn(page, "pt-10 pb-16 lg:pt-16")}>
      <h1 className="max-w-[14em] text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.98] font-light tracking-[-0.02em] text-balance text-ink">
        Your timeline starts with the first memory
      </h1>
      <p className="mt-4 max-w-[32em] text-lg text-pretty text-ink-soft">
        Add a photo or a story, and it takes its place in the year it happened.
      </p>
      <ButtonLink href={ADD_MEMORY} size="lg" className="mt-8 max-sm:w-full">
        Add the first memory
      </ButtonLink>
      <div aria-hidden="true" className="mt-14 grid gap-6 border-t border-gold/40 pt-10 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("bg-paper p-2.5 ring-1 ring-gold/25", i > 0 && "max-sm:hidden")}>
            <span className="grid aspect-[4/3] place-items-center border-2 border-dashed border-line-strong/45 bg-linen/50">
              {i === 0 && <ImagePlus className="size-9 text-line-strong" strokeWidth={1.5} />}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
