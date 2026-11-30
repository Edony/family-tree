"use client";

import { Lock, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { family, people } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, getPerson } from "@/lib/memories";
import { useTimeline } from "@/lib/useTimeline";
import { BAvatar, BPrivacyChip } from "./ui";

/** Concept B timeline: a soft vertical line with year markers and rounded cards. */
export function BTimeline() {
  const timeline = useTimeline();

  return (
    <>
      <h1 className="text-[2.2rem] font-extrabold leading-tight tracking-tight sm:text-[2.9rem]">
        {timeline.person ? `${timeline.person.firstName}'s timeline` : "Family timeline"}
      </h1>
      <p className="mt-1 text-b-muted">
        {timeline.count} memories, from {timeline.years[0]} to {timeline.years[timeline.years.length - 1]}
      </p>

      {/* Whole family or one person */}
      <div className="mt-6 rounded-[1.75rem] bg-b-card p-4 shadow-b-card sm:p-5">
        <div
          role="group"
          aria-label="Whose memories to show"
          className="grid grid-cols-2 gap-1 rounded-full bg-b-bg p-1.5 sm:inline-grid sm:min-w-[26rem]"
        >
          <button
            type="button"
            aria-pressed={!timeline.personId}
            onClick={timeline.showWholeFamily}
            className={`inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-4 text-[17px] font-bold transition-colors ${
              !timeline.personId ? "bg-b-accent text-white shadow-b-card" : "text-b-muted hover:text-b-ink"
            }`}
          >
            <Users className="h-5 w-5" aria-hidden />
            Whole family
          </button>
          <button
            type="button"
            aria-pressed={Boolean(timeline.personId)}
            onClick={() => timeline.setPersonId(timeline.personId ?? family.currentUserId)}
            className={`inline-flex min-h-[50px] items-center justify-center rounded-full px-4 text-[17px] font-bold transition-colors ${
              timeline.personId ? "bg-b-accent text-white shadow-b-card" : "text-b-muted hover:text-b-ink"
            }`}
          >
            One person
          </button>
        </div>

        {timeline.personId ? (
          <div className="b-scroll -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Choose a person">
            {people.map((person) => {
              const active = person.id === timeline.personId;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => timeline.setPersonId(person.id)}
                  className={`inline-flex min-h-[52px] shrink-0 items-center gap-2.5 rounded-full border-2 py-1 pl-1.5 pr-5 text-[17px] font-bold transition-colors ${
                    active
                      ? "border-b-accent bg-b-accent-soft text-b-accent-deep"
                      : "border-b-line bg-b-card hover:border-b-accent"
                  }`}
                >
                  <BAvatar person={person} className="h-10 w-10" />
                  {person.firstName}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Jump to a year: stays in view while you scroll */}
      <nav
        aria-label="Jump to a year"
        className="sticky top-[var(--proto-bar)] z-20 -mx-5 mt-4 bg-b-bg/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8"
      >
        <div className="b-scroll flex items-center gap-2 overflow-x-auto">
          <span className="shrink-0 pr-1 text-[15px] font-bold text-b-muted">Jump to</span>
          {timeline.years.map((year) => (
            <a
              key={year}
              href={`#year-${year}`}
              className="inline-flex min-h-[46px] shrink-0 items-center rounded-full border-2 border-b-line bg-b-card px-4 text-[16px] font-bold hover:border-b-accent hover:text-b-accent-deep"
            >
              {year}
            </a>
          ))}
        </div>
      </nav>

      {/* The line */}
      <div className="relative mt-4 pl-9 before:absolute before:bottom-0 before:left-[11px] before:top-2 before:w-[3px] before:rounded-full before:bg-b-line sm:pl-14 sm:before:left-[19px]">
        {timeline.decades.map((decade) => (
          <section key={decade.decade}>
            <h2 className="relative -ml-9 mt-8 inline-flex min-h-[40px] items-center rounded-full bg-b-ink px-5 text-[17px] font-extrabold text-white first:mt-0 sm:-ml-14">
              {decade.label}
            </h2>

            {decade.years.map((group) => (
              <div key={group.year} id={`year-${group.year}`} className="relative scroll-mt-[calc(var(--proto-bar)+5.5rem)] pt-7">
                <span
                  className="absolute -left-9 top-[2.15rem] flex h-[25px] w-[25px] items-center justify-center rounded-full border-[3px] border-b-accent bg-b-bg sm:-left-14 sm:ml-2"
                  aria-hidden
                />
                <h3 className="text-[1.6rem] font-extrabold leading-none tracking-tight text-b-accent-deep">{group.year}</h3>
                <div className="mt-4 space-y-4">
                  {group.memories.map((memory) => (
                    <TimelineCard key={memory.id} memory={memory} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

function TimelineCard({ memory }: { memory: Memory }) {
  const author = getPerson(memory.authorId);

  if (memory.sealed) {
    return (
      <div className="flex items-start gap-4 rounded-[1.75rem] border-2 border-dashed border-b-accent/40 bg-b-accent-soft/50 p-5 sm:p-6">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-b-accent text-white">
          <Lock className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <p className="text-[15px] font-semibold text-b-muted">Sealed on {formatDate(memory.date)}</p>
          <h4 className="text-[20px] font-extrabold leading-snug tracking-tight">{memory.title}</h4>
          <p className="mt-1 text-[16px] text-b-ink/80">{memory.revealNote}</p>
          <BPrivacyChip level={memory.privacy} className="mt-3 bg-white" />
        </div>
      </div>
    );
  }

  return (
    <Link
      href={conceptHref("b", "memory", memory.id)}
      className="group grid overflow-hidden rounded-[1.75rem] bg-b-card shadow-b-card transition-transform hover:-translate-y-0.5 sm:grid-cols-[15rem_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-[11.5rem]">
        <Photo
          id={memory.cover}
          sizes="(min-width: 640px) 240px, 100vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="p-5 sm:p-6">
        <p className="text-[15px] font-semibold text-b-muted">{formatDate(memory.date)}</p>
        <h4 className="mt-0.5 text-[21px] font-extrabold leading-snug tracking-tight group-hover:text-b-accent-deep">
          {memory.title}
        </h4>
        <p className="mt-1 inline-flex items-center gap-1.5 text-[15px] text-b-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          {memory.place}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <BPrivacyChip level={memory.privacy} />
          <span className="inline-flex items-center gap-2 text-[15px] font-semibold">
            <BAvatar person={author} className="h-7 w-7" />
            {author.firstName}
          </span>
        </div>
      </div>
    </Link>
  );
}
