"use client";

import { ImagePlus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Button, ButtonLink, SearchBox } from "@/components/ui";
import type { Person } from "@/data/types";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { PersonMenu } from "./person-menu";
import {
  allDecades,
  decadeOf,
  decadesOf,
  matching,
  memoriesOf,
  personById,
  rowsOf,
  spanInWords,
  yearsByDecade,
} from "./timeline-data";
import { YearOf, type Look } from "./year-looks";

const page = "mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-14";

/** Three ways to lay the timeline out, side by side behind the buttons 1, 2 and 3, so the client can choose one. */
const looks: { look: Look; name: string }[] = [
  { look: "list", name: "List" },
  { look: "strip", name: "Strip" },
  { look: "chapters", name: "Chapters" },
];

/** Reads whose timeline to show from the address: `?person=lucy`, or `?empty=1` for a family with no memories yet. */
export function TimelineFromAddress() {
  const params = useSearchParams();
  if (params.get("empty") === "1") return <EmptyTimeline />;
  const person = personById(params.get("person"));
  const look = looks.find(({ look }) => look === params.get("look"))?.look ?? "list";
  return (
    <>
      <Timeline key={person?.id ?? "everyone"} person={person} look={look} />
      <LookSwitch look={look} />
    </>
  );
}

/**
 * The family's memories in the order they happened, decade by decade and year by year, like the pages of an album.
 * A bar that stays in view while scrolling jumps to any decade, and narrows the album to one person.
 */
export function Timeline({ person, look = "list" }: { person: Person | null; look?: Look }) {
  const [query, setQuery] = useState("");
  const searched = useDeferredValue(query.trim());
  const rows = useMemo(() => rowsOf(matching(memoriesOf(person), searched)), [person, searched]);
  const years = useMemo(() => yearsByDecade(rows), [rows]);
  const decades = useMemo(() => decadesOf(rows), [rows]);
  const first = rows[0]?.year ?? null;
  const [active, setActive] = useState(first);
  const bar = useRef<HTMLDivElement>(null);
  // Until when the page is still on its way to a decade that was chosen in the bar.
  const goingUntil = useRef(0);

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
      // On the way to a chosen decade, that one stays marked, not each one the page passes.
      const now = performance.now();
      if (now < goingUntil.current) goingUntil.current = now + 200;
      else if (!frame) frame = requestAnimationFrame(update);
    }
    // Scrolling by hand on the way there takes over.
    function byHand() {
      goingUntil.current = 0;
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", byHand, { passive: true });
    window.addEventListener("touchmove", byHand, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", byHand);
      window.removeEventListener("touchmove", byHand);
    };
  }, [first]);

  function jumpTo(decade: number) {
    const heading = document.getElementById(`decade-${decade}-title`);
    const year = years.get(decade)?.[0];
    if (!heading || !bar.current || year === undefined) return;
    // Where the bar's lower edge is once it sticks, not where it is now: from the top of the page it still has to move.
    const under = parseFloat(getComputedStyle(bar.current).top) + bar.current.offsetHeight;
    const calm = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    goingUntil.current = performance.now() + 500;
    window.scrollTo({
      top: heading.getBoundingClientRect().top + window.scrollY - under - 24,
      behavior: calm ? "smooth" : "auto",
    });
    heading.focus({ preventScroll: true });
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
        {/* Search and the person on one row, or under each other when big words leave no room; the years in the bar below. */}
        <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3 sm:gap-x-3">
          <SearchBox
            label="Search memories"
            hint="Search"
            value={query}
            onChange={setQuery}
            className="grow-999 basis-30"
          />
          <PersonMenu person={person} />
        </div>
      </header>

      <div
        ref={bar}
        data-timeline-bar
        className={cn(
          "sticky top-17 z-10 border-y border-line bg-ivory/95 backdrop-blur-sm sideways:top-0 lg:top-0",
          first === null && "hidden",
        )}
      >
        {/* With nothing to jump to, the bar is not shown. */}
        <div className={cn(page, "py-2")}>
          <YearJump years={years} active={active} onJump={jumpTo} />
        </div>
      </div>

      <div className={cn(page, "pb-16")}>
        {first === null && searched ? (
          <div className="grid justify-items-center gap-5 py-12 text-center">
            <p className="font-display text-2xl leading-tight text-balance text-ink-soft italic">
              Nothing matches “{searched}”.
            </p>
            <Button variant="outline" onClick={() => setQuery("")}>
              Clear the search
            </Button>
          </div>
        ) : first === null ? (
          <NothingWith person={person} />
        ) : (
          decades.map(({ decade, rows }) => (
            <section
              key={decade}
              id={`decade-${decade}`}
              data-year={rows[0].year}
              aria-labelledby={`decade-${decade}-title`}
              className="pt-12 first:pt-8 lg:pt-16"
            >
              <h2
                id={`decade-${decade}-title`}
                tabIndex={-1}
                className="border-b-2 border-forest pb-2.5 text-[clamp(2rem,3.5vw,2.75rem)] leading-none font-light text-forest lining-nums outline-none"
              >
                {decade}s
              </h2>
              {rows.map((row) => (
                <YearOf key={row.year} look={look} year={row.year} memories={row.memories} />
              ))}
            </section>
          ))
        )}
      </div>
    </>
  );
}

/**
 * The decades as a row of chips, each going to its decade on the page. The decade being read is filled in.
 * On a phone the row scrolls sideways.
 */
function YearJump({
  years,
  active,
  onJump,
}: {
  years: Map<number, number[]>;
  active: number | null;
  onJump: (decade: number) => void;
}) {
  const tiles = useRef<HTMLDivElement>(null);
  const open = active === null ? null : decadeOf(active);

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
    <nav aria-label="Jump to a decade" className="min-w-0">
      <div ref={tiles} className="relative -mx-2 flex gap-2 overflow-x-auto px-2 py-1 [scrollbar-width:none]">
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
              onClick={() => inDecade && onJump(decade)}
              className="min-h-11 shrink-0 cursor-pointer rounded-full px-4 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors ring-inset lining-nums tabular-nums hover:bg-linen hover:text-ink disabled:cursor-default disabled:text-ink-soft/40 disabled:ring-line/60 disabled:hover:bg-transparent aria-[current]:bg-forest aria-[current]:text-ivory aria-[current]:ring-forest"
            >
              {decade}s
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** The buttons 1, 2 and 3 that change the look, kept in the address so a look can be shared. */
function LookSwitch({ look }: { look: Look }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  function choose(next: Look) {
    const query = new URLSearchParams(params);
    if (next === "list") query.delete("look");
    else query.set("look", next);
    const words = query.toString();
    router.replace(words ? `${path}?${words}` : path, { scroll: false });
  }
  return (
    <div
      role="group"
      aria-label="How the timeline looks"
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 gap-1 rounded-full bg-forest-deep/90 p-1 shadow-lifted backdrop-blur-sm lg:bottom-6 lg:left-[calc(50%+2.5rem)]"
    >
      {looks.map(({ look: each, name }, i) => (
        <button
          key={each}
          type="button"
          aria-pressed={look === each}
          onClick={() => choose(each)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-on-forest-soft transition-colors hover:text-on-forest aria-pressed:bg-ivory aria-pressed:text-forest"
        >
          <b className="font-display text-lg">{i + 1}</b>
          <span className="font-medium">{name}</span>
        </button>
      ))}
    </div>
  );
}

/** One person with no memories yet. */
function NothingWith({ person }: { person: Person | null }) {
  return (
    <div className="grid justify-items-center gap-5 py-12 text-center">
      <p className="font-display text-2xl leading-tight text-balance text-ink-soft italic">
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
      <h1 className="max-w-[14em] text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-balance text-forest">
        Your timeline starts with the first memory
      </h1>
      <p className="mt-3 max-w-[32em] text-pretty text-ink-soft">
        Add a photo or a story, and it takes its place in the year it happened.
      </p>
      <ButtonLink href={ADD_MEMORY} className="mt-6 max-sm:w-full">
        Add the first memory
      </ButtonLink>
      <div aria-hidden="true" className="mt-14 grid gap-6 border-t border-gold/40 pt-10 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("bg-paper p-2.5 ring-1 ring-gold/25", i > 0 && "max-sm:hidden")}>
            <span className="grid aspect-[4/3] place-items-center border-2 border-dashed border-line-strong/45 bg-linen/50">
              {i === 0 && <ImagePlus className="size-7 text-line-strong" strokeWidth={1.5} />}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
