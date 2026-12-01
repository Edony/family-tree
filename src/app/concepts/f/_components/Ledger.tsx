"use client";

import { ChevronDown, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { people, privacyLevels } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, getPerson, yearOf } from "@/lib/memories";
import { useTimeline } from "@/lib/useTimeline";

/** One line in the ledger: the year in the margin, the memory beside it. Opens in place. */
function Entry({
  memory,
  open,
  onToggle,
}: {
  memory: Memory;
  open: boolean;
  onToggle: () => void;
}) {
  const author = getPerson(memory.authorId);
  const sealed = memory.sealed;
  return (
    <article
      id={memory.id}
      className="scroll-mt-[calc(var(--proto-bar)+90px)] border-b border-[#8a5a2b]/15 last:border-b-0"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        disabled={sealed}
        className="grid w-full grid-cols-[var(--margin)_1fr] items-start py-6 text-left disabled:cursor-default"
      >
        {/* the year, in the margin */}
        <span className="pr-3 text-right font-f-title text-[1.35rem] leading-none text-[#8a3b2b]/85 sm:pr-5 sm:text-[1.7rem]">
          {yearOf(memory.date)}
        </span>

        <span className="grid gap-4 pl-4 sm:grid-cols-[130px_1fr_auto] sm:gap-6 sm:pl-7">
          {sealed ? (
            <span className="flex aspect-[4/3] w-[110px] self-start items-center justify-center bg-f-linen-deep text-f-ink-soft sm:w-auto">
              <Lock aria-hidden className="h-6 w-6" strokeWidth={1.5} />
            </span>
          ) : (
            <span className="f-mount block w-[110px] self-start !p-[6px] sm:w-auto">
              <span className="block aspect-[4/3] overflow-hidden">
                <Photo
                  id={memory.cover}
                  sizes="130px"
                  className="h-full w-full object-cover"
                />
              </span>
            </span>
          )}

          <span className="block">
            <span className="block font-f-title text-[1.45rem] leading-[1.15] text-f-ink sm:text-[1.7rem]">
              {memory.title}
            </span>
            <span className="mt-1 block font-f-type text-[11px] uppercase tracking-[0.14em] text-f-ink-soft">
              {formatDate(memory.date)} · {memory.place.split(",")[0]}
            </span>
            <span className="mt-2 block max-w-[60ch] font-f-body text-[1.05rem] leading-[1.55] text-f-ink-soft">
              {sealed ? memory.revealNote : memory.excerpt}
            </span>
            <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="flex -space-x-1.5">
                {memory.peopleIds.map((id) => {
                  const p = getPerson(id);
                  return (
                    <span
                      key={id}
                      title={p.firstName}
                      className="block h-7 w-[22px] overflow-hidden rounded-[50%] ring-2 ring-[#f5f0e6]"
                    >
                      <Photo
                        id={p.photo}
                        sizes="22px"
                        className="h-full w-full object-cover sepia-[0.4]"
                      />
                    </span>
                  );
                })}
              </span>
              <span className="font-f-body text-[15px] italic text-f-ink-soft">
                written by {author.firstName}
              </span>
              {memory.privacy !== "family" ? (
                <span className="inline-flex items-center gap-1.5 font-f-type text-[11px] uppercase tracking-[0.12em] text-[#8a3b2b]">
                  <PrivacyIcon level={memory.privacy} className="h-3.5 w-3.5" />
                  {privacyLevels[memory.privacy].label}
                </span>
              ) : null}
            </span>
          </span>

          {!sealed ? (
            <ChevronDown
              aria-hidden
              className={`hidden h-5 w-5 text-f-ink-soft transition-transform duration-300 sm:block ${open ? "rotate-180" : ""}`}
            />
          ) : null}
        </span>
      </button>

      {open && !sealed ? (
        <div className="f-rise grid grid-cols-[var(--margin)_1fr] pb-8">
          <span />
          <div className="grid gap-6 pl-4 sm:pl-7 lg:grid-cols-[1fr_260px] lg:gap-10">
            <div className="max-w-[62ch] space-y-3 font-f-body text-[1.1rem] leading-[1.7] text-f-ink">
              {memory.story.map((p) => (
                <p key={p.slice(0, 30)} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
              {memory.comments.length ? (
                <ul className="mt-6 space-y-3 border-t border-[#8a5a2b]/20 pt-5">
                  {memory.comments.map((c) => (
                    <li
                      key={c.text}
                      className="font-f-hand text-[1.3rem] leading-[1.35] text-[#3b2a1a]"
                    >
                      &ldquo;{c.text}&rdquo;{" "}
                      <span className="font-f-type text-[11px] uppercase tracking-[0.12em] text-f-ink-soft">
                        — {getPerson(c.authorId).firstName}, {c.when}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            {memory.photos.length ? (
              <ul className="grid grid-cols-2 gap-4 self-start lg:grid-cols-1">
                {memory.photos.map((id) => (
                  <li key={id} className="f-mount">
                    <div className="aspect-[4/3] overflow-hidden">
                      <Photo
                        id={id}
                        sizes="260px"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}

/**
 * The family's ledger: every memory written into one long book, decade by
 * decade, with the year in the red margin. Pick a face to see only theirs.
 */
export function Ledger() {
  const { personId, setPersonId, showWholeFamily, decades, count, person } =
    useTimeline();
  const [openId, setOpenId] = useState<string | null>(null);

  // Arriving from Home with #memory-id: open that one and bring it into view.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const timer = setTimeout(() => {
      setOpenId(id);
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    });
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-8">
      {/* whose memories */}
      <div className="px-2 sm:px-0">
        <p className="font-f-type text-[12px] uppercase tracking-[0.18em] text-f-ink-soft">
          Whose memories
        </p>
        <ul className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-3">
          <li>
            <button
              type="button"
              onClick={showWholeFamily}
              aria-pressed={!personId}
              className={`inline-flex min-h-[44px] items-center rounded-[3px] px-4 font-f-type text-[12px] uppercase tracking-[0.14em] ${
                !personId
                  ? "f-brassplate"
                  : "border border-f-ink/40 text-f-ink-soft hover:border-f-ink hover:text-f-ink"
              }`}
            >
              Everyone
            </button>
          </li>
          {people.map((p) => {
            const active = p.id === personId;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setPersonId(active ? null : p.id)}
                  aria-pressed={active}
                  className="group flex min-w-[44px] flex-col items-center gap-1"
                >
                  <span
                    className={`block h-[46px] w-9 overflow-hidden rounded-[50%] ring-offset-[3px] ring-offset-f-linen transition-[box-shadow] ${
                      active
                        ? "ring-2 ring-f-brass"
                        : "ring-1 ring-[#8a5a2b]/35 group-hover:ring-[#8a5a2b]"
                    }`}
                  >
                    <Photo
                      id={p.photo}
                      sizes="36px"
                      className={`h-full w-full object-cover ${active ? "" : "sepia-[0.5]"}`}
                    />
                  </span>
                  <span
                    className={`font-f-type text-[10px] uppercase tracking-[0.1em] ${active ? "text-f-ink" : "text-f-ink-soft"}`}
                  >
                    {p.firstName}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p
          className="mt-5 font-f-body text-[1.05rem] italic text-f-ink-soft"
          aria-live="polite"
        >
          {count} {count === 1 ? "memory" : "memories"}
          {person ? ` with ${person.firstName}` : " in the house"}
        </p>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[150px_1fr]">
        {/* the index of decades */}
        <nav aria-label="Decades" className="hidden lg:block">
          <ul className="sticky top-[calc(var(--proto-bar)+100px)] space-y-1">
            {decades.map((d) => (
              <li key={d.decade}>
                <a
                  href={`#decade-${d.decade}`}
                  className="flex min-h-[40px] items-center justify-between border-b border-[#8a5a2b]/20 font-f-type text-[13px] uppercase tracking-[0.12em] text-f-ink-soft hover:text-f-ink"
                >
                  {d.label}
                  <span className="text-[11px]">
                    {d.years.reduce((s, y) => s + y.memories.length, 0)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* the ledger itself */}
        <div className="f-ledger rounded-[2px] [--margin:64px] sm:[--margin:96px]">
          {decades.map((d) => (
            <section
              key={d.decade}
              id={`decade-${d.decade}`}
              aria-label={d.label}
              className="scroll-mt-[calc(var(--proto-bar)+80px)]"
            >
              <h2 className="grid grid-cols-[var(--margin)_1fr] border-b-2 border-double border-[#8a5a2b]/40 pb-3 pt-9">
                <span />
                <span className="pl-4 font-f-title text-[clamp(2rem,4vw,3rem)] leading-none text-f-ink sm:pl-7">
                  The <em className="text-[#8a5a2b]">{d.label}</em>
                </span>
              </h2>
              {d.years
                .flatMap((y) => y.memories)
                .map((m) => (
                  <Entry
                    key={m.id}
                    memory={m}
                    open={openId === m.id}
                    onToggle={() => setOpenId(openId === m.id ? null : m.id)}
                  />
                ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
