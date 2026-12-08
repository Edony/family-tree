"use client";

import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, Loading } from "@/components/ui";
import { fullName } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { AppPage } from "@/features/app-shell/app-page";
import { useShowEmpty } from "@/features/app-shell/show-empty";
import { ClosedEnvelope } from "@/features/reveal/closed-envelope";
import { openHref, useLetters, type Letter } from "./letters";

/**
 * Letters for you: everything the family has left for this member, kept in one quiet place.
 * Waiting ones open on their own screen; ones still to come show the day they open; opened ones can be read again.
 */
export function LettersPage() {
  return (
    <AppPage>
      <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">Letters for you</h1>
      <Suspense fallback={<Loading label="Finding your letters" />}>
        <Piles />
      </Suspense>
    </AppPage>
  );
}

function Piles() {
  const letters = useLetters();
  const { waiting, coming, opened } = useShowEmpty() ? { waiting: [], coming: [], opened: [] } : letters;
  if (!waiting.length && !coming.length && !opened.length) {
    return (
      <div className="mt-8 grid justify-items-center gap-5 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-14 text-center">
        <ClosedEnvelope initial="" still className="w-36" />
        <p className="font-display text-2xl text-ink">No letters yet</p>
        <p className="max-w-[28em] text-lg text-pretty text-ink-soft">
          When someone in the family leaves a letter for you, it is kept here safely until its day.
        </p>
      </div>
    );
  }
  return (
    <div className="mt-10 grid gap-16">
      {waiting.length > 0 && (
        <Pile title="Waiting for you">
          {waiting.map((letter) => (
            <li key={letter.id}>
              <Waiting letter={letter} />
            </li>
          ))}
        </Pile>
      )}
      {coming.length > 0 && (
        <Pile title="Still to come">
          {coming.map((letter) => (
            <li key={letter.id}>
              <Coming letter={letter} />
            </li>
          ))}
        </Pile>
      )}
      {opened.length > 0 && (
        <section aria-labelledby="pile-opened">
          <h2 id="pile-opened" className="text-[1.75rem] text-ink">
            Opened
          </h2>
          <ul className="mt-5 grid max-w-3xl divide-y divide-line border-y border-line">
            {opened.map((letter) => (
              <li key={letter.id}>
                <Opened letter={letter} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Pile({ title, children }: { title: string; children: ReactNode }) {
  const id = `pile-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-[1.75rem] text-ink">
        {title}
      </h2>
      <ul className="mt-5 grid max-w-3xl gap-4">{children}</ul>
    </section>
  );
}

/* One letter is one slim row: the envelope, who it is from, and, when it is time, the button to open it. */
const row =
  "group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 rounded-sm p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:p-5";
const lifts = "transition hover:-translate-y-0.5 motion-reduce:hover:translate-y-0";
const openIt =
  "col-span-2 inline-flex min-h-tap items-center justify-center rounded-full px-8 font-medium transition-colors sm:col-span-1";
const envelopeWidth = "w-20 sm:w-36";

/** Who it is from, a line about when, and the words they wrote on the outside, in their hand. */
function About({ letter, line, face = true }: { letter: Letter; line: string; face?: boolean }) {
  const { by } = letter;
  return (
    <span className="grid min-w-0 gap-0.5">
      <span className="flex items-center gap-2.5">
        {face && <Avatar name={fullName(by)} photo={by.photo} size="xs" decorative />}
        <span className="font-display text-xl leading-tight text-ink sm:text-2xl">From {by.firstName}</span>
      </span>
      <span className="text-ink-soft lining-nums">{line}</span>
      {letter.note && <span className="mt-1 font-hand text-lg leading-snug text-walnut">{letter.note}</span>}
    </span>
  );
}

function Waiting({ letter }: { letter: Letter }) {
  const { by } = letter;
  if (letter.afterPassing) {
    return (
      <Link href={openHref(letter)} className={cn(row, lifts, "bg-[#EEEAE2] ring-1 ring-line")}>
        <span className={cn("grid place-items-center", envelopeWidth)}>
          <span className="rounded-full p-1 ring-1 ring-line-strong">
            <Image
              src={by.photo}
              alt=""
              width={96}
              height={96}
              className="size-14 rounded-full object-cover grayscale sm:size-20"
            />
          </span>
        </span>
        <About letter={letter} face={false} line={`${by.birthDate.slice(0, 4)} – ${by.deathDate?.slice(0, 4) ?? ""}`} />
        <span className={cn(openIt, "border-2 border-line-strong bg-paper text-forest group-hover:border-forest")}>
          Open it
        </span>
      </Link>
    );
  }
  return (
    <Link
      href={openHref(letter)}
      className={cn(row, lifts, "bg-paper shadow-soft ring-1 ring-gold/25 hover:shadow-lifted")}
    >
      <ClosedEnvelope initial={by.firstName.charAt(0)} className={envelopeWidth} />
      <About letter={letter} line={`Written on ${formatDate(letter.memory.addedOn)}`} />
      <span className={cn(openIt, "bg-forest text-on-forest group-hover:bg-forest-deep")}>Open it</span>
    </Link>
  );
}

function Coming({ letter }: { letter: Letter }) {
  return (
    <div className={cn(row, "bg-paper/60 ring-1 ring-line")}>
      <ClosedEnvelope initial={letter.by.firstName.charAt(0)} still className={envelopeWidth} />
      <About letter={letter} line={`Opens on ${formatDate(letter.opensOn)}`} />
    </div>
  );
}

function Opened({ letter }: { letter: Letter }) {
  const { by, memory } = letter;
  return (
    <Link
      href={`/memories/${letter.id}`}
      className="flex min-h-tap items-center gap-4 py-4 transition-colors hover:bg-linen/60 sm:px-2"
    >
      <Avatar
        name={fullName(by)}
        photo={by.photo}
        size="md"
        decorative
        className={letter.afterPassing ? "grayscale" : undefined}
      />
      <span className="grid min-w-0">
        <span className="font-display text-xl leading-snug text-ink">{memory.title}</span>
        <span className="text-ink-soft lining-nums">
          From {by.firstName}, written on {formatDate(memory.addedOn)}
        </span>
      </span>
    </Link>
  );
}
