"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { family, people } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, getPerson, yearOf } from "@/lib/memories";
import { useTimeline } from "@/lib/useTimeline";
import { DAvatar, DLabel, DPrivacyBadge } from "./ui";

/**
 * Concept D timeline: one gold thread down the page, decades as green
 * medallions, memories resting on either side of it like pages of a family book.
 */
export function DTimeline() {
  const timeline = useTimeline();
  // The position of each memory in the whole list decides which side it sits on.
  const order = timeline.decades.flatMap((d) => d.years.flatMap((y) => y.memories.map((m) => m.id)));

  return (
    <>
      <section className="bg-d-forest text-d-cream">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:pb-14 sm:pt-14">
          <DLabel light>
            {timeline.count} memories &middot; {timeline.years[0]} to {timeline.years[timeline.years.length - 1]}
          </DLabel>
          <h1 className="mt-5 font-d-display text-[3.2rem] font-medium leading-none tracking-tight sm:text-[4.75rem]">
            {timeline.person ? (
              <>
                The story of <em className="text-d-gold-light">{timeline.person.firstName}</em>
              </>
            ) : (
              "Our family story"
            )}
          </h1>

          {/* Whole family or one person */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Whose memories to show"
              className="grid grid-cols-2 rounded-[12px] border border-d-cream/30 p-1 sm:w-[24rem]"
            >
              <button
                type="button"
                aria-pressed={!timeline.personId}
                onClick={timeline.showWholeFamily}
                className={`min-h-[50px] rounded-[9px] px-3 text-[17px] font-semibold transition-colors ${
                  !timeline.personId ? "bg-d-cream text-d-forest" : "text-d-cream hover:bg-d-cream/10"
                }`}
              >
                Whole family
              </button>
              <button
                type="button"
                aria-pressed={Boolean(timeline.personId)}
                onClick={() => timeline.setPersonId(timeline.personId ?? family.currentUserId)}
                className={`min-h-[50px] rounded-[9px] px-3 text-[17px] font-semibold transition-colors ${
                  timeline.personId ? "bg-d-cream text-d-forest" : "text-d-cream hover:bg-d-cream/10"
                }`}
              >
                One person
              </button>
            </div>

            {timeline.personId ? (
              <label className="flex items-center gap-3 text-[17px]">
                <span className="text-d-cream/85">Show</span>
                <select
                  value={timeline.personId}
                  onChange={(event) => timeline.setPersonId(event.target.value)}
                  className="min-h-[54px] flex-1 rounded-[10px] border border-d-gold-light/70 bg-d-forest-deep px-4 text-[18px] font-semibold text-d-cream sm:flex-none sm:min-w-[15rem]"
                >
                  {people.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.fullName}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        </div>
      </section>

      {/* Jump to a year, grouped by decade */}
      <nav aria-label="Jump to a year" className="border-b border-d-line bg-d-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start gap-x-8 gap-y-3 px-5 py-5">
          <p className="d-caps w-full text-[13px] text-d-gold-deep lg:w-auto lg:pt-3">Jump to a year</p>
          {timeline.decades.map((decade) => (
            <div key={decade.decade} className="flex items-center">
              <span className="mr-1 font-d-display text-[1.15rem] font-semibold italic text-d-soft">{decade.label}</span>
              {decade.years.map((group) => (
                <a
                  key={group.year}
                  href={`#year-${group.year}`}
                  className="flex min-h-[46px] items-center px-2 font-d-display text-[1.45rem] font-semibold text-d-forest underline decoration-d-gold/60 underline-offset-4 hover:decoration-d-forest"
                >
                  {group.year}
                </a>
              ))}
            </div>
          ))}
        </div>
      </nav>

      {/* The thread */}
      <div className="relative mx-auto max-w-5xl px-5 pb-6 pt-12">
        <span
          className="absolute bottom-0 left-[52px] top-12 w-px bg-d-gold/70 md:left-1/2"
          aria-hidden
        />

        {timeline.decades.map((decade) => (
          <section key={decade.decade} className="mt-10 first:mt-0">
            <h2 className="relative z-10 mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-d-forest font-d-display text-[1.25rem] font-semibold text-d-gold-light md:mx-auto md:h-24 md:w-24 md:text-[1.75rem]">
              {decade.label}
            </h2>

            {decade.years.map((group) => (
              <div key={group.year} id={`year-${group.year}`} className="scroll-mt-[calc(var(--proto-bar)+6rem)]">
                {group.memories.map((memory) => (
                  <TimelineRow key={memory.id} memory={memory} left={order.indexOf(memory.id) % 2 === 0} />
                ))}
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

function TimelineRow({ memory, left }: { memory: Memory; left: boolean }) {
  const year = yearOf(memory.date);
  return (
    <div className="relative items-center py-5 pl-16 md:grid md:grid-cols-2 md:gap-x-20 md:pl-0">
      {/* The knot on the thread */}
      <span
        className="absolute left-8 top-9 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border border-d-gold bg-d-cream md:left-1/2 md:top-1/2 md:-translate-y-1/2"
        aria-hidden
      />
      <p className="font-d-display text-[2rem] font-semibold leading-none text-d-gold-deep md:hidden">{year}</p>
      <div className={`mt-3 md:mt-0 ${left ? "" : "md:col-start-2"}`}>
        {memory.sealed ? <SealedCard memory={memory} /> : <MemoryCard memory={memory} />}
      </div>
      <p
        className={`hidden font-d-display text-[4.5rem] font-medium leading-none text-d-gold md:block ${
          left ? "md:col-start-2" : "md:col-start-1 md:row-start-1 md:text-right"
        }`}
      >
        {year}
      </p>
    </div>
  );
}

function MemoryCard({ memory }: { memory: Memory }) {
  const author = getPerson(memory.authorId);
  return (
    <Link
      href={conceptHref("d", "memory", memory.id)}
      className="group block overflow-hidden rounded-[16px] border border-d-line bg-d-ivory shadow-d-card"
    >
      <div className="aspect-[3/2] overflow-hidden">
        <Photo
          id={memory.cover}
          sizes="(min-width: 768px) 440px, 100vw"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="p-6">
        <p className="d-caps text-[12px] text-d-gold-deep">{formatDate(memory.date)}</p>
        <h3 className="mt-2 font-d-display text-[1.9rem] font-semibold leading-[1.08] text-d-forest group-hover:underline group-hover:decoration-d-gold group-hover:underline-offset-4">
          {memory.title}
        </h3>
        <p className="mt-1 text-[16px] text-d-soft">{memory.place}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <DPrivacyBadge level={memory.privacy} />
          <span className="inline-flex items-center gap-2 text-[15px] text-d-soft">
            <DAvatar person={author} className="h-7 w-7" />
            Told by {author.firstName}
          </span>
        </div>
      </div>
    </Link>
  );
}

function SealedCard({ memory }: { memory: Memory }) {
  return (
    <div className="rounded-[16px] border border-d-gold/70 bg-d-forest p-7 text-center text-d-cream shadow-d-card">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-d-gold-light text-d-gold-light">
        <Lock className="h-6 w-6" strokeWidth={1.5} aria-hidden />
      </span>
      <p className="d-caps mt-4 text-[12px] text-d-gold-light">Sealed on {formatDate(memory.date)}</p>
      <h3 className="mt-2 font-d-display text-[1.9rem] font-medium leading-[1.08]">{memory.title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-[16px] text-d-cream/85">{memory.revealNote}</p>
      <DPrivacyBadge level={memory.privacy} light className="mt-4" />
    </div>
  );
}
