"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import { memories } from "@/data/family";
import { currentUser, getPerson, lifeSpan, yearOf } from "@/lib/memories";

/** Where each person sits, in % of the drawing: one row per generation. */
const ROWS = { first: 16, second: 52, third: 86 };
const spots: { id: string; x: number; y: number }[] = [
  { id: "arthur", x: 40, y: ROWS.first },
  { id: "margaret", x: 60, y: ROWS.first },
  { id: "helen", x: 14, y: ROWS.second },
  { id: "daniel", x: 34, y: ROWS.second },
  { id: "tom", x: 66, y: ROWS.second },
  { id: "priya", x: 86, y: ROWS.second },
  { id: "sofia", x: 24, y: ROWS.third },
  { id: "leo", x: 76, y: ROWS.third },
];

/** Couples, the year they married when the family knows it, and the line down to their children. */
const couples: { from: number; to: number; y: number; married?: string; children?: number[] }[] = [
  { from: 40, to: 60, y: ROWS.first, married: "m. 1963", children: [24, 76] },
  { from: 14, to: 34, y: ROWS.second, married: "m. 1992", children: [24] },
  { from: 66, to: 86, y: ROWS.second, children: [76] },
];

const labels = [
  { y: ROWS.first, text: "Grandparents" },
  { y: ROWS.second, text: "Their children" },
  { y: ROWS.third, text: "Grandchildren" },
];

/** The gold lines: between partners, then down and across to the children. */
function Lines() {
  const half = 6.5; // half the width of a portrait, in %
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
      <g className="e-fade-in" stroke="var(--e-gold)" strokeWidth="1.6" strokeLinecap="round">
        {couples.map((c) => {
          const mid = (c.from + c.to) / 2;
          const kids = c.children ?? [];
          const drop = kids.length > 1 ? 40 : c.y;
          const nextRow = c.y === ROWS.first ? ROWS.second : ROWS.third;
          return (
            <g key={`${c.from}-${c.to}`}>
              {/* partners */}
              <path vectorEffect="non-scaling-stroke" d={`M ${c.from + half} ${c.y} H ${c.to - half}`} />
              {kids.length > 1 ? (
                <>
                  {/* down from the couple, across to each family */}
                  <path vectorEffect="non-scaling-stroke" d={`M ${mid} ${c.y} V ${drop}`} />
                  <path vectorEffect="non-scaling-stroke" d={`M ${Math.min(...kids)} ${drop} H ${Math.max(...kids)}`} />
                  {kids.map((k) => (
                    <path key={k} vectorEffect="non-scaling-stroke" d={`M ${k} ${drop} V ${nextRow}`} />
                  ))}
                </>
              ) : kids.length === 1 ? (
                <path vectorEffect="non-scaling-stroke" d={`M ${mid} ${c.y} V ${nextRow - 9}`} />
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function Medallion({ id, onOpen }: { id: string; onOpen: () => void }) {
  const person = getPerson(id);
  const you = person.id === currentUser.id;
  return (
    <button type="button" onClick={onOpen} className="e-pop group flex w-[clamp(64px,11vw,128px)] flex-col items-center text-center" aria-label={`${person.fullName}, ${lifeSpan(person)}`}>
      {/* an old oval portrait frame: gold, a thin inner line, and the photo */}
      <span className="relative block aspect-[4/5] w-full rounded-[50%] bg-[linear-gradient(145deg,#e9cf8f,#a88039_45%,#e2c98f_70%,#8a6a28)] p-[5%] shadow-[0_14px_28px_-12px_rgb(60_40_20/0.6)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.04]">
        <span className="block h-full w-full rounded-[50%] bg-e-linen p-[4%]">
          <span className={`block h-full w-full overflow-hidden rounded-[50%] ${person.died ? "grayscale" : ""}`}>
            <Photo id={person.photo} sizes="128px" className="h-full w-full object-cover" />
          </span>
        </span>
        {you ? (
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-e-clay px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-e-linen">
            You
          </span>
        ) : null}
      </span>
      <span className="relative z-10 mt-2 block rounded-full bg-e-cream/95 px-2.5 py-1">
        <span className="block font-e-display text-[clamp(0.95rem,1.6vw,1.35rem)] leading-none text-e-ink">{person.firstName}</span>
        <span className="mt-1 block font-e-hand text-[clamp(0.95rem,1.4vw,1.2rem)] leading-none text-e-clay">
          {person.died ? `${person.born} – ${person.died}` : person.born}
        </span>
      </span>
    </button>
  );
}

function PersonCard({ id, onClose }: { id: string; onClose: () => void }) {
  const person = getPerson(id);
  const theirs = memories
    .filter((m) => !m.sealed && m.privacy !== "private" && m.peopleIds.includes(id))
    .sort((a, b) => a.date.localeCompare(b.date));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-e-night/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={person.fullName}
        onClick={(e) => e.stopPropagation()}
        className="e-rise relative max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-t-[28px] bg-e-linen p-7 sm:rounded-[28px] sm:p-9"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full text-e-soft hover:bg-e-sand"
        >
          <X aria-hidden className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-5">
          <span className={`block h-24 w-20 shrink-0 overflow-hidden rounded-[50%] ring-4 ring-e-gold/60 ${person.died ? "grayscale" : ""}`}>
            <Photo id={person.photo} sizes="96px" className="h-full w-full object-cover" />
          </span>
          <div>
            <h2 className="font-e-display text-[2rem] leading-none text-e-ink">{person.fullName}</h2>
            <p className="mt-2 font-e-hand text-[1.4rem] leading-none text-e-clay">
              {person.role} · {lifeSpan(person)}
            </p>
          </div>
        </div>
        <p className="mt-6 font-e-display text-[1.25rem] italic leading-snug text-e-ink/85">&ldquo;{person.note}&rdquo;</p>
        {theirs.length > 0 ? (
          <ul className="mt-7 grid grid-cols-3 gap-3">
            {theirs.slice(0, 6).map((m) => (
              <li key={m.id} className="bg-white p-1.5 pb-2 shadow-[0_10px_20px_-12px_rgb(60_40_20/0.5)]">
                <span className="block aspect-square overflow-hidden">
                  <Photo id={m.cover} sizes="160px" className="h-full w-full object-cover" />
                </span>
                <span className="mt-1.5 block text-center font-e-hand text-[1.1rem] leading-none text-e-clay">{yearOf(m.date)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The family tree, in clear rows: grandparents, their children, the
 * grandchildren. Partners are joined side by side, with the year they married;
 * gold lines run down to their children. Tap anyone to open their story.
 */
export function FamilyTree() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <div className="relative mx-auto w-full max-w-5xl rounded-[28px] border border-e-sand bg-e-linen/70 px-2 py-6 sm:px-6 sm:py-10">
        <div className="relative mx-auto aspect-[100/118] w-full sm:aspect-[1000/700]">
          {/* the generations, written down the side */}
          {labels.map((l) => (
            <p
              key={l.text}
              className="absolute left-0 hidden -translate-y-1/2 -rotate-90 font-e-hand text-[1.3rem] leading-none text-e-gold-deep/80 xl:block"
              style={{ top: `${l.y}%`, transformOrigin: "left center", marginLeft: "-0.5rem" }}
            >
              {l.text}
            </p>
          ))}

          <Lines />

          {/* the knot between partners, and the year they married */}
          {couples.map((c) => (
            <div
              key={`knot-${c.from}`}
              aria-hidden
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{ left: `${(c.from + c.to) / 2}%`, top: `${c.y}%` }}
            >
              <svg width="22" height="14" viewBox="0 0 28 18" fill="none" className="bg-e-linen">
                <path d="M2 9c5 0 6-6 12-6s3 12 0 12-3-12 0-12 7 6 12 6" stroke="var(--e-gold)" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              {c.married ? (
                <span className="absolute top-full mt-1 whitespace-nowrap font-e-hand text-[clamp(0.95rem,1.4vw,1.2rem)] leading-none text-e-clay">
                  {c.married}
                </span>
              ) : null}
            </div>
          ))}

          {spots.map((spot, i) => (
            <div
              key={spot.id}
              className="absolute -translate-x-1/2 -translate-y-[38%]"
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, "--d": `${600 + i * 110}ms` } as React.CSSProperties}
            >
              <Medallion id={spot.id} onOpen={() => setOpen(spot.id)} />
            </div>
          ))}
        </div>
      </div>
      {open ? <PersonCard id={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
