"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Mic, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { dayAndMonth } from "@/lib/dates";
import { memoryKinds } from "@/lib/memory-kinds";
import { OLD, privacyBadge } from "./memory-card";
import { PhotoViewer } from "./photo-viewer";

/**
 * Three ways to show a year, tried side by side so the client can choose one. In all three every memory has the same
 * parts in the same places: one square picture, what kind it is, when in the year, and its title.
 */
export type Look = "list" | "strip" | "chapters";

/** The year on the left and its memories beside it, on a screen wide enough for both. */
export const besideYear =
  "grid grid-cols-1 gap-5 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[11rem_minmax(0,1fr)]";

export function YearOf({ look, year, memories }: { look: Look; year: number; memories: Memory[] }) {
  if (look === "strip") return <StripYear year={year} memories={memories} />;
  if (look === "chapters") return <ChapterYear year={year} memories={memories} />;
  return <ListYear year={year} memories={memories} />;
}

/** Look 1: one memory to a line, the day on the left, so the year reads from top to bottom like a list. */
function ListYear({ year, memories }: { year: number; memories: Memory[] }) {
  return (
    <YearSection year={year} memories={memories} shown={5} beside>
      {(list) => (
        <ul id={`year-${year}-memories`} className="divide-y divide-line">
          {list.map((memory) => (
            <li key={memory.id}>
              <div className="group relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 py-3 sm:grid-cols-[4.5rem_auto_minmax(0,1fr)] sm:gap-5">
                <span className="text-ink-soft lining-nums tabular-nums max-sm:hidden">{inYear(memory)}</span>
                <Thumb memory={memory} sizes="96px" className="size-18 rounded-xl sm:size-24" />
                <span className="grid gap-1">
                  <Title memory={memory} />
                  <Meta memory={memory} when={inYear(memory)} whenOnPhone />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </YearSection>
  );
}

/** One square of the strip: two across on a phone, three on a tablet, four on a wide screen, so a row ends cleanly. */
const tile = "w-[calc((100%-1rem)/2)] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]";

/**
 * Look 2: the years down the page and each year's memories beside them, in one row of same-sized squares. A year with
 * more than fits is moved along with the arrows at its sides, a row at a time, or by a finger on a phone.
 */
function StripYear({ year, memories }: { year: number; memories: Memory[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ back: false, on: false });

  // Which arrows to show: none at the start or the end, none when everything fits.
  const measure = useCallback(() => {
    const list = row.current;
    if (!list) return;
    setEnds({ back: list.scrollLeft > 4, on: list.scrollLeft + list.clientWidth < list.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  function move(direction: 1 | -1) {
    const list = row.current;
    if (!list) return;
    const calm = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * (list.clientWidth + 16), behavior: calm ? "smooth" : "auto" });
  }

  return (
    <YearSection year={year} memories={memories} beside>
      {(list) => (
        <div className="relative">
          <ul
            ref={row}
            id={`year-${year}-memories`}
            onScroll={measure}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {list.map((memory) => (
              <li key={memory.id} className={cn("shrink-0 snap-start", tile)}>
                <div className="group relative grid gap-2">
                  <Thumb
                    memory={memory}
                    sizes="(min-width: 64rem) 200px, (min-width: 40rem) 30vw, 45vw"
                    className="aspect-square w-full rounded-xl"
                  />
                  <Meta memory={memory} when={inYear(memory)} />
                  <Title memory={memory} className="line-clamp-2 text-lg" />
                </div>
              </li>
            ))}
          </ul>
          {/* The arrows sit at the middle of the pictures, on a box as tall as one of them. */}
          {ends.back && <Arrow side="back" onMove={() => move(-1)} />}
          {ends.on && <Arrow side="on" onMove={() => move(1)} />}
        </div>
      )}
    </YearSection>
  );
}

function Arrow({ side, onMove }: { side: "back" | "on"; onMove: () => void }) {
  const Icon = side === "back" ? ChevronLeft : ChevronRight;
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-0 grid aspect-square items-center",
        tile,
        side === "back" ? "left-0 justify-items-start" : "right-0 justify-items-end",
      )}
    >
      <button
        type="button"
        onClick={onMove}
        className={cn(
          "pointer-events-auto z-20 grid size-11 cursor-pointer place-items-center rounded-full bg-paper text-forest shadow-lifted ring-1 ring-line transition-colors hover:bg-ivory",
          side === "back" ? "-ml-3 sm:-ml-5" : "-mr-3 sm:-mr-5",
        )}
      >
        <Icon aria-hidden="true" className="size-6" />
        <span className="sr-only">{side === "back" ? "Earlier memories" : "Later memories"}</span>
      </button>
    </span>
  );
}

/** Look 3: each year opens with one picture, large, and its other memories are listed under it. */
function ChapterYear({ year, memories }: { year: number; memories: Memory[] }) {
  const lead = memories.find((memory) => memory.photo || memory.video);
  const ordered = lead ? [lead, ...memories.filter((memory) => memory !== lead)] : memories;
  return (
    <YearSection year={year} memories={ordered} shown={5}>
      {(list) => {
        const rest = lead ? list.slice(1) : list;
        return (
          <div id={`year-${year}-memories`} className="grid gap-4">
            {lead && (
              <div className="group relative grid gap-3">
                <Thumb
                  memory={lead}
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="aspect-[16/9] w-full rounded-2xl"
                />
                <span className="grid gap-1">
                  <Title memory={lead} className="text-[1.75rem]" />
                  <Meta memory={lead} when={inYear(lead)} />
                </span>
              </div>
            )}
            {rest.length > 0 && (
              <ul className="divide-y divide-line border-y border-line">
                {rest.map((memory) => (
                  <li key={memory.id}>
                    <div className="group relative flex items-center gap-4 py-3">
                      <Thumb memory={memory} sizes="64px" className="size-16 rounded-lg" />
                      <span className="grid gap-0.5">
                        <Title memory={memory} className="text-lg" />
                        <Meta memory={memory} when={inYear(memory)} />
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      }}
    </YearSection>
  );
}

/** When in its year a memory happened, as far as the family knows: "3 Mar", "Mar", "Around", or nothing. */
function inYear(memory: Memory) {
  const { day, month } = dayAndMonth(memory.eventDate);
  if (memory.dateKnown === "day") return `${day} ${month}`;
  if (memory.dateKnown === "month") return month;
  if (memory.dateKnown === "around") return "Around";
  return "";
}

/** A year: its number and how many memories it holds, then its memories. A busy year shows its first few. */
function YearSection({
  year,
  memories,
  shown,
  beside,
  children,
}: {
  year: number;
  memories: Memory[];
  shown?: number;
  beside?: boolean;
  children: (list: Memory[]) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const section = useRef<HTMLElement>(null);
  // Folding away a single memory would hide less than it saves.
  const folds = shown !== undefined && memories.length > shown + 1;
  const list = folds && !open ? memories.slice(0, shown) : memories;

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
      className={cn(
        "border-t border-line py-8 first-of-type:border-t-0 lg:py-10",
        beside ? besideYear : "grid max-w-3xl gap-5",
      )}
    >
      <div className={cn(!beside && "flex items-baseline gap-4")}>
        <h3
          id={`year-${year}-title`}
          tabIndex={-1}
          className="text-[clamp(1.75rem,3vw,2.25rem)] leading-none text-ink lining-nums outline-none"
        >
          {year}
        </h3>
        <p className={cn("text-ink-soft", beside && "mt-2")}>
          {memories.length} {memories.length === 1 ? "memory" : "memories"}
        </p>
      </div>
      <div>
        {children(list)}
        {folds && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`year-${year}-memories`}
            onClick={() => (open ? fold() : setOpen(true))}
            className="mt-4 flex min-h-tap w-full cursor-pointer items-center justify-center gap-2.5 rounded-full font-medium text-forest ring-1 ring-line transition-colors ring-inset hover:bg-linen"
          >
            {open ? "Show fewer" : `Show all ${memories.length} from ${year}`}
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

/**
 * The memory's picture, always the same shape: its photo, the first frame of its film, or the mark of its kind.
 * A memory with more than one photo or film says how many more, and that opens all of them, large.
 */
function Thumb({ memory, sizes, className }: { memory: Memory; sizes: string; className: string }) {
  const { Icon } = memoryKinds[memory.kind];
  const photo = memory.photo;
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  const count = (photo ? 1 + (memory.photos?.length ?? 0) : 0) + (memory.video ? 1 : 0);
  const [viewing, setViewing] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <span className={cn("relative block shrink-0 overflow-hidden bg-linen", className)}>
      {photo ? (
        <Image
          src={photo.src}
          alt=""
          fill
          sizes={sizes}
          className={cn(
            "object-cover",
            photo.height > photo.width && "object-[50%_25%]",
            old && "contrast-95 sepia-35",
          )}
        />
      ) : memory.video ? (
        <video
          src={`${memory.video.src}#t=0.5`}
          preload="metadata"
          muted
          playsInline
          aria-hidden="true"
          className="size-full object-cover"
        />
      ) : (
        <span className="grid size-full place-items-center">
          <Icon aria-hidden="true" className="size-1/3 text-walnut/80" strokeWidth={1.25} />
        </span>
      )}
      {memory.video && !photo && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-10 place-items-center rounded-full bg-paper/90 text-forest shadow-soft">
            <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
      )}
      {count > 1 && (
        <button
          ref={opener}
          type="button"
          onClick={() => setViewing(true)}
          className="absolute right-1.5 bottom-1.5 z-10 inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-full bg-forest-deep/85 px-2.5 text-sm font-medium text-ivory lining-nums backdrop-blur-sm transition-colors hover:bg-forest-deep"
        >
          +{count - 1}
          <span className="sr-only"> more in {memory.title}: see them all</span>
        </button>
      )}
      {viewing && (
        <PhotoViewer
          memory={memory}
          onClose={() => {
            setViewing(false);
            opener.current?.focus();
          }}
        />
      )}
    </span>
  );
}

/** The memory's title, and the way into it: the link reaches over the whole memory, the picture's button aside. */
function Title({ memory, className }: { memory: Memory; className?: string }) {
  return (
    <Link
      href={`/memories/${memory.id}`}
      className={cn(
        "font-display text-[1.375rem] leading-tight text-ink outline-none group-hover:text-forest after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-forest",
        className,
      )}
    >
      {memory.title}
    </Link>
  );
}

/** What kind of memory it is, a voice if one was added to it, when in the year, and who may see it if not everyone. */
function Meta({ memory, when, whenOnPhone }: { memory: Memory; when?: string; whenOnPhone?: boolean }) {
  const { label, Icon } = memoryKinds[memory.kind];
  const privacy = privacyBadge(memory);
  // The letters stand a little above the middle of their line, so the icons are lifted to stand level with them.
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft lining-nums [&_svg]:-translate-y-[0.09em]">
      <span className="inline-flex items-center gap-1.5">
        <Icon aria-hidden="true" className="size-4 text-walnut" strokeWidth={2} />
        {label}
      </span>
      {memory.voice && memory.kind !== "voice" && (
        <span className="inline-flex items-center gap-1 text-walnut">
          <Mic aria-hidden="true" className="size-4" strokeWidth={2} />
          Voice
        </span>
      )}
      {when && (
        <span className={cn("inline-flex items-center gap-2", whenOnPhone && "sm:hidden")}>
          {/* Drawn, not written: the font's own dot stands too high and too close to the date. */}
          <span aria-hidden="true" className="size-[0.2em] -translate-y-[0.09em] rounded-full bg-current" />
          {when}
        </span>
      )}
      {privacy && (
        <span className="inline-flex items-center gap-1 text-walnut">
          {privacy.Icon && <privacy.Icon aria-hidden="true" className="size-4" strokeWidth={2} />}
          {privacy.words}
        </span>
      )}
    </span>
  );
}
