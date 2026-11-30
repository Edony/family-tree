import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { home, people } from "@/data/family";
import { currentUser, getMemory, yearOf } from "@/lib/memories";
import { RolledLetter } from "../../_components/RolledLetter";

export const metadata: Metadata = { title: "Home" };

const latest = home.latestIds.map((id) => getMemory(id));
const onThisDay = getMemory(home.onThisDay.memoryId);
const living = people.filter((p) => !p.died);

/** Inside the family space: few words, many faces, one letter waiting. */
export default function ConceptEHome() {
  return (
    <main className="pb-24">
      {/* ---------- Greeting, and who is here ---------- */}
      <section className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 pb-10 pt-12 sm:px-10 sm:pt-16">
        <h1 className="font-e-display text-[clamp(2.8rem,6.5vw,5.2rem)] leading-[1] tracking-[-0.01em] text-e-ink">
          Welcome home, <em className="text-e-clay">{currentUser.firstName}</em>.
        </h1>
        <ul className="flex -space-x-3" aria-label="The family">
          {living.map((person) => (
            <li key={person.id} title={person.firstName}>
              <span className="block h-12 w-12 overflow-hidden rounded-full ring-[3px] ring-e-cream">
                <Photo id={person.photo} sizes="48px" className="h-full w-full object-cover" />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- On this day, and the letter that is waiting ---------- */}
      <section className="mx-auto grid max-w-6xl gap-6 px-5 sm:px-10 lg:grid-cols-[1.55fr_1fr]">
        <Link
          href={conceptHref("e", "timeline")}
          className="group relative block min-h-[360px] overflow-hidden rounded-[28px] bg-e-night text-e-linen"
        >
          <Photo
            id={onThisDay.cover}
            sizes="(min-width: 1024px) 700px, 100vw"
            className="absolute inset-0 h-full w-full object-cover sepia-[0.35] transition-[transform,filter] duration-[1600ms] group-hover:scale-[1.03] group-hover:sepia-0"
          />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(14_31_23/0.88),rgb(14_31_23/0.15)_60%,transparent)]" />
          <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10">
            <p className="font-e-hand text-[1.8rem] leading-none text-e-gold-soft">{home.onThisDay.label}</p>
            <h2 className="mt-3 max-w-md font-e-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.05]">{onThisDay.title}</h2>
            <span className="mt-4 inline-flex items-center gap-2 text-[16px] font-semibold text-e-linen/80 group-hover:text-e-linen">
              Open it <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>

        <div className="flex flex-col justify-between overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#efe4cf,#e2d2b3)] p-7 sm:p-9">
          <div>
            <h2 className="font-e-display text-[clamp(1.9rem,3vw,2.5rem)] leading-[1.08] text-e-ink">
              A letter from <em className="text-e-clay">Dad</em> is waiting.
            </h2>
            <p className="mt-2 font-e-hand text-[1.45rem] leading-none text-e-clay">Rolled up in 2017. Tap to open.</p>
          </div>
          <div className="-mx-4 mt-6">
            <RolledLetter
              from="Dad"
              date="8th October 2017"
              greeting="My dear Helen,"
              body="If you are reading this, you are sixty. I built the porch swing at sixty-one, so go and do something that surprises them."
              signOff="All my love, always,"
              signature="Dad"
            />
          </div>
        </div>
      </section>

      {/* ---------- This week's question ---------- */}
      <section className="mx-auto mt-14 flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 sm:px-10">
        <h2 className="font-e-display text-[clamp(2rem,4vw,3rem)] italic leading-[1.05] text-e-ink">
          &ldquo;{home.storyPrompt.question}&rdquo;
        </h2>
        <button
          type="button"
          className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-e-forest px-7 text-[16px] font-semibold text-e-linen hover:bg-e-night"
        >
          <PenLine aria-hidden className="h-4 w-4" /> Tell this story
        </button>
      </section>

      {/* ---------- Latest memories, as prints on the table ---------- */}
      <section aria-label="Recently added" className="mx-auto mt-16 max-w-6xl px-5 sm:px-10">
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-7 lg:grid-cols-3">
          {latest.map((memory, i) => (
            <li key={memory.id}>
              <Link
                href={conceptHref("e", "timeline")}
                className="block rounded-[3px] bg-e-linen p-2.5 pb-4 shadow-[0_2px_3px_rgb(60_40_20/0.1),0_22px_36px_-22px_rgb(60_40_20/0.5)] transition-[rotate,translate] duration-500 hover:-translate-y-1 hover:rotate-0 sm:p-3 sm:pb-5"
                style={{ rotate: `${[-1.2, 0.8, -0.5, 1.1, -0.9, 0.6][i % 6]}deg` }}
              >
                <div className="aspect-[4/3] overflow-hidden bg-e-sand">
                  <Photo id={memory.cover} sizes="(min-width: 1024px) 340px, 45vw" className="h-full w-full object-cover" />
                </div>
                <div className="flex items-baseline justify-between gap-3 px-1 pt-3">
                  <h3 className="font-e-hand text-[1.25rem] leading-tight text-e-ink sm:text-[1.5rem]">{memory.title}</h3>
                  <span className="shrink-0 font-e-hand text-[1.15rem] text-e-clay sm:text-[1.3rem]">{yearOf(memory.date)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
