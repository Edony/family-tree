"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { memories, tree } from "@/data/family";
import type { TreeNode } from "@/data/family";
import { getPerson, lifeSpan, yearOf } from "@/lib/memories";

/** When each couple married, from their own memories. */
const married: Record<string, number> = {
  "arthur+margaret": 1963,
  "helen+daniel": 1992,
};

const LINE = "bg-[#8a5a2b]/55";

function Person({
  id,
  selected,
  onSelect,
}: {
  id: string;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const p = getPerson(id);
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={selected}
      className="group flex w-[64px] flex-col items-center text-center sm:w-[120px]"
    >
      <span
        className={`block h-[62px] w-[50px] overflow-hidden rounded-[50%] ring-offset-[3px] ring-offset-[#f5f0e6] transition-[box-shadow] sm:h-[112px] sm:w-[90px] sm:ring-offset-4 ${
          selected
            ? "ring-2 ring-f-brass"
            : "ring-1 ring-[#8a5a2b]/50 group-hover:ring-[#8a5a2b]"
        }`}
      >
        <Photo
          id={p.photo}
          sizes="90px"
          className={`h-full w-full object-cover transition-[filter] duration-500 ${p.died ? "grayscale sepia-[0.5]" : "sepia-[0.45]"} ${selected ? "sepia-0" : ""}`}
        />
      </span>
      <span
        className={`mt-2 font-f-title text-[1.05rem] leading-tight sm:text-[1.35rem] ${selected ? "text-[#8a5a2b]" : "text-f-ink"}`}
      >
        {p.firstName}
      </span>
      <span className="mt-0.5 font-f-type text-[9px] uppercase tracking-[0.08em] text-f-ink-soft sm:text-[11px] sm:tracking-[0.12em]">
        {p.died ? `${p.born}–${p.died}` : p.born}
      </span>
    </button>
  );
}

/** One couple (or one person), and below them their children, joined by fine lines. */
function Branch({
  node,
  selected,
  onSelect,
}: {
  node: TreeNode;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [a, b] = node.partners;
  const year = b ? married[`${a}+${b}`] : undefined;
  const n = node.children.length;
  return (
    <div className="flex flex-col items-center">
      <div className="flex items-start gap-1 sm:gap-3">
        <Person id={a} selected={selected === a} onSelect={onSelect} />
        {b ? (
          <>
            <span className="mt-[24px] flex flex-col items-center sm:mt-[46px]">
              <span className="font-f-hand text-[1.25rem] leading-none text-[#8a5a2b] sm:text-[1.6rem]">
                m.
              </span>
              {year ? (
                <span className="mt-0.5 font-f-type text-[9px] tracking-[0.08em] text-f-ink-soft sm:text-[11px]">
                  {year}
                </span>
              ) : null}
            </span>
            <Person id={b} selected={selected === b} onSelect={onSelect} />
          </>
        ) : null}
      </div>

      {n ? (
        <>
          <span aria-hidden className={`h-7 w-px sm:h-10 ${LINE}`} />
          <div
            className="relative grid w-full"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {n > 1 ? (
              <span
                aria-hidden
                className={`absolute top-0 h-px ${LINE}`}
                style={{ left: `${50 / n}%`, right: `${50 / n}%` }}
              />
            ) : null}
            {node.children.map((child) => (
              <div
                key={child.partners.join("+")}
                className="flex flex-col items-center"
              >
                <span aria-hidden className={`h-7 w-px sm:h-10 ${LINE}`} />
                <Branch node={child} selected={selected} onSelect={onSelect} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/**
 * The family record, like the printed page at the front of an old family
 * book: three generations, married couples joined by "m.", and fine lines
 * down to the children. Pick anyone to read about them.
 */
export function FamilyRecord() {
  const [selected, setSelected] = useState("margaret");
  const panel = useRef<HTMLDivElement>(null);
  const person = getPerson(selected);
  const theirs = memories.filter(
    (m) =>
      !m.sealed && (m.peopleIds.includes(selected) || m.authorId === selected),
  );

  function select(id: string) {
    setSelected(id);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setTimeout(() =>
        panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-3 sm:px-8 lg:grid-cols-[1fr_340px] lg:items-start">
      {/* the record page */}
      <div className="rounded-[2px] bg-[#f5f0e6] px-2 pb-12 pt-10 shadow-[0_1px_2px_rgb(60_40_20/0.15),0_30px_60px_-40px_rgb(60_40_20/0.6)] sm:px-8 sm:pt-12">
        <div className="mx-auto mb-10 max-w-md border-y border-[#8a5a2b]/35 py-3 text-center">
          <p className="font-f-title text-[clamp(1.8rem,3.6vw,2.6rem)] italic leading-none text-f-ink">
            Family Record
          </p>
          <p className="mt-1.5 font-f-type text-[11px] uppercase tracking-[0.22em] text-f-ink-soft">
            Three generations · since 1938
          </p>
        </div>
        <Branch node={tree} selected={selected} onSelect={select} />
      </div>

      {/* the one you picked */}
      <div
        ref={panel}
        className="scroll-mt-[calc(var(--proto-bar)+84px)] lg:sticky lg:top-[calc(var(--proto-bar)+92px)]"
      >
        <article
          key={selected}
          className="f-rise f-paper-card rounded-[2px] p-6 text-f-ink sm:p-7"
          aria-live="polite"
        >
          <div className="flex items-center gap-5">
            <span className="block h-[104px] w-[84px] shrink-0 overflow-hidden rounded-[50%] ring-1 ring-[#8a5a2b]/50 ring-offset-4 ring-offset-f-paper">
              <Photo
                id={person.photo}
                sizes="84px"
                className={`h-full w-full object-cover ${person.died ? "grayscale sepia-[0.4]" : "sepia-[0.25]"}`}
              />
            </span>
            <div>
              <h2 className="font-f-title text-[1.9rem] leading-[1.05]">
                {person.fullName}
              </h2>
              <p className="mt-1 font-f-body text-[1.05rem] italic text-f-ink-soft">
                {person.role}
              </p>
              <p className="mt-1 font-f-type text-[11px] uppercase tracking-[0.14em] text-f-ink-soft">
                {lifeSpan(person)}
              </p>
            </div>
          </div>
          <p className="mt-5 font-f-hand text-[1.35rem] leading-[1.45] text-[#3b2a1a]">
            {person.note}
          </p>

          {theirs.length ? (
            <>
              <p className="mt-6 border-t border-[#8a5a2b]/25 pt-4 font-f-type text-[11px] uppercase tracking-[0.16em] text-f-ink-soft">
                In {theirs.length} {theirs.length === 1 ? "memory" : "memories"}
              </p>
              <ul className="mt-3 space-y-3">
                {theirs.slice(0, 4).map((m) => (
                  <li key={m.id}>
                    <Link
                      href={`${conceptHref("f", "timeline")}#${m.id}`}
                      className="group flex items-center gap-3"
                    >
                      <span className="f-mount block w-[72px] shrink-0 !p-1">
                        <span className="block aspect-[4/3] overflow-hidden">
                          <Photo
                            id={m.cover}
                            sizes="72px"
                            className="h-full w-full object-cover"
                          />
                        </span>
                      </span>
                      <span>
                        <span className="block font-f-title text-[1.05rem] leading-tight group-hover:text-[#8a5a2b]">
                          {m.title}
                        </span>
                        <span className="font-f-type text-[10px] uppercase tracking-[0.12em] text-f-ink-soft">
                          {yearOf(m.date)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </article>
      </div>
    </div>
  );
}
