"use client";

import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, Loading } from "@/components/ui";
import { fullName } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { AppPage } from "@/features/app-shell/app-page";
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
  const { waiting, coming, opened } = useLetters();
  if (!waiting.length && !coming.length && !opened.length) {
    return (
      <p className="mt-6 max-w-[30em] text-lg text-pretty text-ink-soft">
        When someone in the family leaves a letter for you, it is kept here until its day.
      </p>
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
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{children}</ul>
    </section>
  );
}

/** A small sealed envelope, as on the opening screen. */
function Envelope({ initial, still }: { initial: string; still?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative block aspect-[16/10] w-full", still && "opacity-75 saturate-[0.6]")}
    >
      <span className="absolute inset-0 rounded-[3px] bg-[#D6C29B]" />
      <span className="absolute inset-0 drop-shadow-[0_0_1px_rgb(110_80_45/0.35)]">
        <span className="absolute inset-0 rounded-l-[3px] bg-[#EBDDC1] [clip-path:polygon(0_0,50%_55%,0_100%)]" />
        <span className="absolute inset-0 rounded-r-[3px] bg-[#E7D8BA] [clip-path:polygon(100%_0,50%_55%,100%_100%)]" />
      </span>
      <span className="absolute inset-0 drop-shadow-[0_-1px_1px_rgb(110_80_45/0.3)]">
        <span className="absolute inset-0 rounded-b-[3px] bg-[linear-gradient(to_bottom,#F2E7D2,#EEE1C8)] [clip-path:polygon(0_100%,50%_46%,100%_100%)]" />
      </span>
      <span className="absolute inset-x-0 top-0 h-[58%] drop-shadow-[0_3px_3px_rgb(60_40_20/0.2)]">
        <span className="absolute inset-0 rounded-t-[3px] bg-[linear-gradient(to_bottom,#E8D9BC,#E0CDAA)] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
      </span>
      <span
        className={cn(
          "absolute top-[58%] left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[48%_52%_50%_50%/52%_47%_53%_48%] shadow-[0_2px_5px_rgb(60_20_10/0.35),inset_0_-2px_3px_rgb(0_0_0/0.25)]",
          still
            ? "bg-[radial-gradient(circle_at_35%_30%,#A08870,#7A6450_55%,#5E4C3C)]"
            : "bg-[radial-gradient(circle_at_35%_30%,#BE6049,#923A29_55%,#6B2418)]",
        )}
      >
        <span className="grid size-[72%] place-items-center rounded-full border border-[rgb(60_15_8/0.35)] font-display text-xl text-[rgb(255_222_205/0.85)] italic">
          {initial}
        </span>
      </span>
    </span>
  );
}

const card = "group grid h-full gap-5 rounded-sm p-5 sm:p-6";
const lifts = "transition hover:-translate-y-0.5 motion-reduce:hover:translate-y-0";

function Waiting({ letter }: { letter: Letter }) {
  const { by } = letter;
  if (letter.afterPassing) {
    return (
      <Link
        href={openHref(letter)}
        className={cn(card, lifts, "content-center justify-items-center bg-[#EEEAE2] text-center ring-1 ring-line")}
      >
        <span className="rounded-full p-1 ring-1 ring-line-strong">
          <Image src={by.photo} alt="" width={96} height={96} className="size-20 rounded-full object-cover grayscale" />
        </span>
        <span className="grid gap-1">
          <span className="font-display text-2xl text-ink">From {by.firstName}</span>
          <span className="text-ink-soft lining-nums">
            {by.birthDate.slice(0, 4)} – {by.deathDate?.slice(0, 4)}
          </span>
        </span>
        <span className="inline-flex min-h-tap w-full items-center justify-center rounded-full border-2 border-line-strong bg-paper px-6 font-medium text-forest transition-colors group-hover:border-forest">
          Open it
        </span>
      </Link>
    );
  }
  return (
    <Link
      href={openHref(letter)}
      className={cn(card, lifts, "content-start bg-paper shadow-soft ring-1 ring-gold/25 hover:shadow-lifted")}
    >
      <Envelope initial={by.firstName.charAt(0)} />
      <span className="flex items-center gap-3">
        <Avatar name={fullName(by)} photo={by.photo} size="sm" decorative />
        <span className="grid">
          <span className="font-display text-2xl leading-tight text-ink">From {by.firstName}</span>
          {letter.note && <span className="font-hand text-lg leading-snug text-walnut">{letter.note}</span>}
        </span>
      </span>
      <span className="inline-flex min-h-tap w-full items-center justify-center rounded-full bg-forest px-6 font-medium text-on-forest transition-colors group-hover:bg-forest-deep">
        Open it
      </span>
    </Link>
  );
}

function Coming({ letter }: { letter: Letter }) {
  const { by } = letter;
  return (
    <div className={cn(card, "content-start bg-paper/60 ring-1 ring-line")}>
      <Envelope initial={by.firstName.charAt(0)} still />
      <span className="flex items-center gap-3">
        <Avatar name={fullName(by)} photo={by.photo} size="sm" decorative />
        <span className="grid">
          <span className="font-display text-2xl leading-tight text-ink">From {by.firstName}</span>
          <span className="text-ink-soft lining-nums">Opens on {formatDate(letter.opensOn)}</span>
        </span>
      </span>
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
