"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { conceptHref } from "@/config/concepts";
import { family, people } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, getPerson } from "@/lib/memories";
import { useTimeline } from "@/lib/useTimeline";
import { AKicker, APrint, APrivacyBadge } from "./ui";

/** Concept A timeline: decades as chapters, years in the margin, like the index of a book. */
export function ATimeline() {
  const timeline = useTimeline();
  const first = timeline.years[0];
  const last = timeline.years[timeline.years.length - 1];

  return (
    <>
      <section className="mx-auto max-w-4xl px-5 pt-12 text-center sm:pt-16">
        <AKicker>
          {timeline.count} memories &middot; {first} to {last}
        </AKicker>
        <h1 className="mt-4 font-a-display text-[2.8rem] leading-[1.05] tracking-tight sm:text-[4.25rem]">
          {timeline.person ? (
            <>
              The life of <em className="text-a-accent">{timeline.person.firstName}</em>
            </>
          ) : (
            "The family timeline"
          )}
        </h1>

        {/* Whole family or one person */}
        <div
          role="group"
          aria-label="Whose memories to show"
          className="mx-auto mt-8 grid max-w-md grid-cols-2 border border-a-ink"
        >
          <button
            type="button"
            aria-pressed={!timeline.personId}
            onClick={timeline.showWholeFamily}
            className={`min-h-[54px] px-3 font-a-display text-[18px] transition-colors ${
              !timeline.personId ? "bg-a-ink text-a-page" : "hover:bg-a-page"
            }`}
          >
            The whole family
          </button>
          <button
            type="button"
            aria-pressed={Boolean(timeline.personId)}
            onClick={() => timeline.setPersonId(timeline.personId ?? family.currentUserId)}
            className={`min-h-[54px] border-l border-a-ink px-3 font-a-display text-[18px] transition-colors ${
              timeline.personId ? "bg-a-ink text-a-page" : "hover:bg-a-page"
            }`}
          >
            One person
          </button>
        </div>

        {timeline.personId ? (
          <div className="mt-5 flex flex-wrap justify-center gap-x-1 gap-y-1" role="group" aria-label="Choose a person">
            {people.map((person) => {
              const active = person.id === timeline.personId;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => timeline.setPersonId(person.id)}
                  className={`min-h-[48px] px-3.5 font-a-display text-[19px] italic underline-offset-[6px] ${
                    active ? "text-a-accent underline decoration-2" : "text-a-soft hover:text-a-ink"
                  }`}
                >
                  {person.firstName}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Jump to a year */}
        <nav aria-label="Jump to a year" className="mt-8 border-y border-a-rule py-3">
          <AKicker className="mb-1">Jump to a year</AKicker>
          <div className="flex flex-wrap justify-center">
            {timeline.years.map((year) => (
              <a
                key={year}
                href={`#year-${year}`}
                className="flex min-h-[46px] min-w-[4rem] items-center justify-center px-2 font-a-display text-[19px] text-a-ink underline-offset-4 hover:text-a-accent hover:underline"
              >
                {year}
              </a>
            ))}
          </div>
        </nav>
      </section>

      <div className="mx-auto max-w-5xl px-5">
        {timeline.decades.map((decade) => (
          <section key={decade.decade} className="mt-16 sm:mt-20">
            <div className="flex items-end justify-between gap-6 border-b-2 border-a-ink pb-3">
              <h2 className="font-a-display text-[3.4rem] italic leading-none tracking-tight sm:text-[5rem]">
                The {decade.label}
              </h2>
              <AKicker className="pb-2">Chapter</AKicker>
            </div>

            {decade.years.map((group) => (
              <div
                key={group.year}
                id={`year-${group.year}`}
                className="grid scroll-mt-[calc(var(--proto-bar)+1rem)] gap-x-10 md:grid-cols-[8rem_1fr]"
              >
                <p className="pt-8 font-a-display text-[2.4rem] leading-none text-a-accent md:pt-10">{group.year}</p>
                <div>
                  {group.memories.map((memory) => (
                    <TimelineEntry key={memory.id} memory={memory} />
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

function TimelineEntry({ memory }: { memory: Memory }) {
  const author = getPerson(memory.authorId);

  if (memory.sealed) {
    return (
      <div className="border-b border-a-rule py-8">
        <div className="border border-dashed border-a-ink/50 bg-a-page px-6 py-8 text-center">
          <Mail className="mx-auto h-7 w-7 text-a-accent" strokeWidth={1.25} aria-hidden />
          <AKicker className="mt-3">A sealed memory &middot; {formatDate(memory.date)}</AKicker>
          <h3 className="mt-2 font-a-display text-[1.7rem] leading-tight">{memory.title}</h3>
          <p className="mx-auto mt-2 max-w-md text-a-ink/85">{memory.revealNote}</p>
          <APrivacyBadge level={memory.privacy} className="mt-4" />
        </div>
      </div>
    );
  }

  return (
    <Link
      href={conceptHref("a", "memory", memory.id)}
      className="group grid items-start gap-5 border-b border-a-rule py-8 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:gap-9"
    >
      <APrint id={memory.cover} ratio="aspect-[4/3]" sizes="(min-width: 640px) 360px, 100vw" />
      <div>
        <AKicker>{formatDate(memory.date)}</AKicker>
        <h3 className="mt-2 font-a-display text-[1.8rem] leading-[1.15] decoration-a-accent/50 underline-offset-4 group-hover:underline sm:text-[2.1rem]">
          {memory.title}
        </h3>
        <p className="mt-1 text-[16px] italic text-a-soft">{memory.place}</p>
        <p className="mt-3 text-a-ink/85">{memory.excerpt}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <APrivacyBadge level={memory.privacy} />
          <span className="text-[16px] italic text-a-soft">Told by {author.firstName}</span>
        </div>
      </div>
    </Link>
  );
}
