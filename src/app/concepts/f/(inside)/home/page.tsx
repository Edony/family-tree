import type { Metadata } from "next";
import Link from "next/link";
import { PenLine } from "lucide-react";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { home, people } from "@/data/family";
import {
  currentUser,
  formatDate,
  getMemory,
  todayLabel,
  yearOf,
} from "@/lib/memories";
import { WaitingLetter } from "../../_components/WaitingLetter";

export const metadata: Metadata = { title: "Home" };

const latest = home.latestIds.map((id) => getMemory(id));
const onThisDay = getMemory(home.onThisDay.memoryId);
const living = people.filter((p) => !p.died);
const inTimeline = (id: string) => `${conceptHref("f", "timeline")}#${id}`;

/** Inside the house: who is home, what happened on this day, a letter in a locked drawer, and what is new. */
export default function ConceptFHome() {
  return (
    <main className="pb-24">
      {/* ---------- Good evening, and who is home ---------- */}
      <section className="mx-auto max-w-6xl px-5 pt-12 sm:px-8 sm:pt-16">
        <p className="font-f-type text-[12px] uppercase tracking-[0.2em] text-f-ink-soft">
          {todayLabel()}
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-f-title text-[clamp(2.8rem,6.4vw,5.2rem)] leading-[1] text-f-ink">
            Good evening,{" "}
            <em className="text-[#8a5a2b]">{currentUser.firstName}</em>.
          </h1>
          <button
            type="button"
            className="f-brassplate inline-flex min-h-[52px] items-center gap-2 rounded-[3px] px-6 font-f-type text-[12px] uppercase tracking-[0.15em]"
          >
            <PenLine aria-hidden className="h-4 w-4" /> Add a memory
          </button>
        </div>
        <ul
          aria-label="Who lives in the house"
          className="mt-8 flex flex-wrap gap-x-5 gap-y-4"
        >
          {living.map((p) => (
            <li key={p.id} className="flex flex-col items-center gap-1.5">
              <span className="block h-[58px] w-[46px] overflow-hidden rounded-[50%] ring-1 ring-[#8a5a2b]/50 ring-offset-[3px] ring-offset-f-linen">
                <Photo
                  id={p.photo}
                  sizes="46px"
                  className="h-full w-full object-cover sepia-[0.4]"
                />
              </span>
              <span className="font-f-type text-[11px] uppercase tracking-[0.12em] text-f-ink-soft">
                {p.firstName}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- On this day, and the letter ---------- */}
      <section className="mx-auto mt-12 grid max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:items-start lg:gap-12">
        <Link
          href={inTimeline(onThisDay.id)}
          className="group grid gap-6 sm:grid-cols-[1.1fr_1fr] sm:items-end"
        >
          <div className="f-mount -rotate-1 transition-transform duration-700 group-hover:rotate-0">
            <div className="aspect-[4/5] overflow-hidden">
              <Photo
                id={onThisDay.cover}
                sizes="(min-width: 1024px) 360px, 90vw"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div>
            <p className="font-f-hand text-[1.7rem] leading-none text-[#8a5a2b]">
              {home.onThisDay.label}
            </p>
            <h2 className="mt-3 font-f-title text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.05] text-f-ink">
              {onThisDay.title}
            </h2>
            <p className="mt-3 font-f-body text-[1.1rem] leading-[1.6] text-f-ink-soft">
              {onThisDay.excerpt}
            </p>
            <p className="mt-4 font-f-type text-[12px] uppercase tracking-[0.14em] text-f-ink-soft">
              {formatDate(onThisDay.date)} · {onThisDay.place.split(",")[0]}
            </p>
          </div>
        </Link>

        <div className="self-center border-y border-[#8a5a2b]/25 py-8 lg:border-y-0 lg:border-l lg:py-2 lg:pl-12">
          <WaitingLetter />
        </div>
      </section>

      {/* ---------- This week's question, as if written in the guestbook ---------- */}
      <section className="mx-auto mt-16 max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 bg-f-linen-deep px-6 py-8 sm:px-10">
          <div>
            <p className="font-f-type text-[12px] uppercase tracking-[0.18em] text-f-ink-soft">
              {home.storyPrompt.kicker}
            </p>
            <p className="mt-2 font-f-hand text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.25] text-[#2b1d14]">
              {home.storyPrompt.question}
            </p>
          </div>
          <button
            type="button"
            className="inline-flex min-h-[50px] items-center rounded-[3px] border border-f-ink/70 px-6 font-f-type text-[12px] uppercase tracking-[0.15em] text-f-ink hover:bg-f-ink hover:text-f-linen"
          >
            Write your answer
          </button>
        </div>
      </section>

      {/* ---------- New in the house, mounted and numbered ---------- */}
      <section
        aria-labelledby="new-title"
        className="mx-auto mt-16 max-w-6xl px-5 sm:px-8"
      >
        <h2
          id="new-title"
          className="font-f-title text-[clamp(2rem,3.6vw,2.8rem)] leading-none text-f-ink"
        >
          New in the <em className="text-[#8a5a2b]">house</em>
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-3">
          {latest.map((m, i) => (
            <li key={m.id}>
              <Link href={inTimeline(m.id)} className="group block">
                <div className="f-mount">
                  <div className="aspect-[4/3] overflow-hidden">
                    <Photo
                      id={m.cover}
                      sizes="(min-width: 1024px) 340px, 45vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <p className="mt-4 font-f-type text-[11px] uppercase tracking-[0.16em] text-f-ink-soft">
                  No. {String(i + 1).padStart(2, "0")} · {yearOf(m.date)}
                </p>
                <h3 className="mt-1 font-f-title text-[1.3rem] leading-[1.15] text-f-ink group-hover:text-[#8a5a2b] sm:text-[1.55rem]">
                  {m.title}
                </h3>
                <p className="mt-1 font-f-body text-[15px] italic text-f-ink-soft">
                  {m.added}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
