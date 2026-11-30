"use client";

import { Lock, Users } from "lucide-react";
import { people } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, yearOf } from "@/lib/memories";
import { useTimeline } from "@/lib/useTimeline";
import { CFace, CLabel, CPrivacyTag, CTile } from "./ui";

/** Concept C timeline: a wall of photographs, with the year written on each one. */
export function CTimeline() {
  const timeline = useTimeline();

  return (
    <>
      <section className="px-5 pt-28 sm:px-10 sm:pt-32">
        <CLabel>
          {timeline.count} memories &middot; {timeline.years[0]} to {timeline.years[timeline.years.length - 1]}
        </CLabel>
        <h1 className="mt-3 text-[3rem] font-light leading-[1.02] tracking-tight sm:text-[5.5rem]">
          {timeline.person ? timeline.person.firstName : "The whole family"}
        </h1>

        {/* Whole family or one person: choose by face */}
        <div
          role="group"
          aria-label="Whose memories to show"
          className="c-scroll -mx-5 mt-8 flex gap-1 overflow-x-auto px-5 pb-2 sm:-mx-10 sm:px-10"
        >
          <button
            type="button"
            aria-pressed={!timeline.personId}
            onClick={timeline.showWholeFamily}
            className="flex w-[76px] shrink-0 flex-col items-center gap-2 py-1 text-[15px]"
          >
            <span
              className={`flex h-[60px] w-[60px] items-center justify-center rounded-full border ${
                !timeline.personId ? "border-c-accent bg-c-accent text-c-accent-ink" : "border-c-line text-c-ink"
              }`}
            >
              <Users className="h-6 w-6" aria-hidden />
            </span>
            <span className={!timeline.personId ? "text-c-accent" : "text-c-muted"}>Everyone</span>
          </button>
          {people.map((person) => {
            const active = person.id === timeline.personId;
            return (
              <button
                key={person.id}
                type="button"
                aria-pressed={active}
                onClick={() => timeline.setPersonId(person.id)}
                className="flex w-[76px] shrink-0 flex-col items-center gap-2 py-1 text-[15px]"
              >
                <span className={`rounded-full p-[3px] ${active ? "ring-2 ring-c-accent" : "ring-1 ring-transparent"}`}>
                  <CFace person={person} className={`h-[54px] w-[54px] ${active ? "" : "opacity-80"}`} />
                </span>
                <span className={active ? "text-c-accent" : "text-c-muted"}>{person.firstName}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Jump to a year: stays at the top while you scroll */}
      <nav
        aria-label="Jump to a year"
        className="sticky top-[var(--proto-bar)] z-20 mt-4 border-y border-c-line bg-c-bg/90 backdrop-blur-md"
      >
        <div className="c-scroll flex items-center overflow-x-auto px-3 sm:px-8">
          {timeline.years.map((year) => (
            <a
              key={year}
              href={`#year-${year}`}
              className="flex min-h-[52px] shrink-0 items-center px-3 text-[17px] tabular-nums text-c-muted hover:text-c-accent"
            >
              {year}
            </a>
          ))}
        </div>
      </nav>

      {timeline.decades.map((decade) => {
        const list = decade.years.flatMap((group) => group.memories);
        return (
          <section key={decade.decade} className="pt-14 sm:pt-20">
            <h2 className="px-5 text-[4.5rem] font-extralight leading-none tracking-tight text-c-ink sm:px-10 sm:text-[8rem]">
              {decade.label}
            </h2>
            <div className="mt-5 grid gap-1 sm:grid-cols-2">
              {list.map((memory, index) => {
                // The first photo of a decade runs edge to edge, and so does a leftover last one.
                const wide = index === 0 || (index === list.length - 1 && list.length % 2 === 0);
                const span = wide ? "sm:col-span-2 aspect-[4/3] sm:aspect-[21/9]" : "aspect-[4/3]";
                return (
                  <div
                    key={memory.id}
                    id={`year-${yearOf(memory.date)}`}
                    className={`scroll-mt-[calc(var(--proto-bar)+54px)] ${span}`}
                  >
                    {memory.sealed ? (
                      <SealedTile memory={memory} />
                    ) : (
                      <CTile
                        memory={memory}
                        showYear
                        className="h-full w-full"
                        sizes={wide ? "100vw" : "(min-width: 640px) 50vw, 100vw"}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}

function SealedTile({ memory }: { memory: Memory }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-end border border-dashed border-c-accent/50 bg-c-raise p-5 sm:p-8">
      <span className="absolute left-5 top-4 text-[2rem] font-light leading-none tabular-nums text-c-ink/70 sm:left-8 sm:top-6 sm:text-[2.75rem]">
        {yearOf(memory.date)}
      </span>
      <Lock className="h-8 w-8 text-c-accent" strokeWidth={1.5} aria-hidden />
      <span className="c-label mt-4 block text-c-muted">Sealed on {formatDate(memory.date)}</span>
      <span className="mt-1.5 block text-[1.5rem] font-light leading-[1.15] sm:text-[2rem]">{memory.title}</span>
      <span className="mt-2 block max-w-md text-[17px] text-c-muted">{memory.revealNote}</span>
      <CPrivacyTag level={memory.privacy} className="mt-3" />
    </div>
  );
}
