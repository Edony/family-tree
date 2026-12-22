"use client";

import { CalendarHeart, Hourglass, Lock, ShieldCheck, UsersRound } from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { DateInput, pickState } from "@/components/ui";
import { currentPersonId, family, getPerson } from "@/data/mock-family";
import type { Privacy } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { useSettings } from "@/features/settings/settings-store";
import { Choices, PeoplePicker } from "./details-fields";
import type { Draft, Problems } from "./editor-state";

interface Props {
  draft: Draft;
  change: (part: Partial<Draft>) => void;
  problems: Problems;
  today: string;
}

const levels: { key: Privacy; Icon: typeof Lock; title: string; text: string }[] = [
  { key: "me", Icon: Lock, title: "Only me", text: "Kept just for you, until you choose to share it." },
  { key: "family", Icon: UsersRound, title: "The family", text: "Everyone in the family can see it." },
  {
    key: "on-date",
    Icon: CalendarHeart,
    title: "Opens on a date",
    text: "Sealed like a letter, and opened on the day you choose.",
  },
  {
    key: "after-passing",
    Icon: Hourglass,
    title: "After I’m gone",
    text: "Kept sealed, and given to the people you choose after your passing.",
  },
];

/** Everyone the memory can be for: the family without the person writing it. */
const others = family.people.filter((person) => person.id !== currentPersonId && !person.deathDate);

function namesOf(ids: string[]): string {
  const names = ids.map((id) => getPerson(id)?.firstName).filter(Boolean) as string[];
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** The days a letter is most often kept for: a child's eighteenth birthday. */
function eighteenths(today: string) {
  return others
    .map((person) => {
      const year = Number(person.birthDate.slice(0, 4)) + 18;
      return { person, day: `${year}${person.birthDate.slice(4)}` };
    })
    .filter(({ day }) => day > today)
    .toSorted((a, b) => a.day.localeCompare(b.day));
}

/**
 * Who can see the memory: the four levels, each on its own card. The two that keep a memory sealed
 * open below like an envelope, with what they need: the day, who it is for, and whether they may know it is coming.
 */
export function WhoCanSee({ draft, change, problems, today }: Props) {
  const id = useId();
  const sealed = draft.privacy === "on-date" || draft.privacy === "after-passing";
  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-5">
      <h2 id={`${id}-title`} className="text-[clamp(2rem,4vw,2.5rem)] leading-tight text-ink">
        Who can see it?
      </h2>
      <fieldset>
        <legend className="sr-only">Who can see it</legend>
        {/* Two by two across the page; one under another in the column beside the photos. */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {levels.map(({ key, Icon, title, text }) => {
            const on = draft.privacy === key;
            return (
              <label
                key={key}
                className={cn(
                  "relative flex min-h-24 cursor-pointer items-start gap-4 rounded-xl border-2 bg-paper p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest sm:p-5",
                  pickState(on),
                )}
              >
                <input
                  type="radio"
                  name={`${id}-privacy`}
                  value={key}
                  checked={on}
                  onChange={() => change({ privacy: key })}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-full",
                    on ? "bg-forest text-on-forest" : "bg-linen text-walnut",
                  )}
                >
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                <span className="grid gap-1 pr-8">
                  <span className="font-display text-[1.5rem] leading-tight text-ink">{title}</span>
                  <span className="text-ink-soft">{text}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-4 right-4 size-6 rounded-full border-2",
                    on
                      ? "border-forest bg-forest shadow-[inset_0_0_0_4px_var(--color-sage-light)]"
                      : "border-line-strong",
                  )}
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      {sealed && (
        <Envelope>
          {draft.privacy === "on-date" ? (
            <OnDate draft={draft} change={change} problems={problems} today={today} />
          ) : (
            <AfterPassing draft={draft} change={change} problems={problems} />
          )}
        </Envelope>
      )}
    </section>
  );
}

/** The sealed choices sit inside an envelope: the paper, its flap, and a wax seal in the middle. */
function Envelope({ children }: { children: ReactNode }) {
  return (
    <div className="relative mt-4 animate-rise rounded-lg bg-gold-soft/70 shadow-soft ring-1 ring-gold/40">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-20 rounded-t-lg bg-[linear-gradient(to_bottom_right,transparent_49.5%,rgb(176_138_98/0.28)_50%,transparent_50.5%),linear-gradient(to_bottom_left,transparent_49.5%,rgb(176_138_98/0.28)_50%,transparent_50.5%)] bg-[length:50%_100%] bg-[position:left_top,right_top] bg-no-repeat sm:h-24"
      />
      <span
        aria-hidden="true"
        className="absolute top-14 left-1/2 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-walnut font-display text-xl text-gold-soft italic shadow-[0_3px_8px_rgb(60_40_20/0.35),inset_0_0_0_3px_rgb(255_255_255/0.12)] sm:top-18"
      >
        {family.name.replace(/^The /, "").charAt(0)}
      </span>
      <div className="grid gap-8 px-5 pt-32 pb-7 sm:px-10 sm:pt-38 sm:pb-10">{children}</div>
    </div>
  );
}

function Recipients({ draft, change, problems }: Omit<Props, "today">) {
  const id = useId();
  return (
    <div className="grid gap-4">
      <h3 className="text-2xl text-ink">Who is it for?</h3>
      <Choices
        name={`${id}-to`}
        options={[
          { key: "family", words: "The whole family" },
          { key: "chosen", words: "Only the people I choose" },
        ]}
        value={draft.to}
        onChange={(to) => change({ to })}
      />
      {draft.to === "chosen" && (
        <PeoplePicker
          label="Choose them"
          people={others}
          chosen={draft.recipients}
          onChange={(recipients) => change({ recipients })}
          error={problems.recipients}
        />
      )}
    </div>
  );
}

function OnDate({ draft, change, problems, today }: Props) {
  const id = useId();
  const birthdays = eighteenths(today);
  const nearest = birthdays.slice(0, 3);
  const chosen = draft.to === "chosen" ? draft.recipients : [];
  // Someone chosen by tapping their birthday here: the others stay, so it is easy to change.
  const tapped =
    chosen.length === 1 && nearest.some(({ person, day }) => person.id === chosen[0] && day === draft.opensOn);
  // Otherwise, once people are chosen, only their birthdays are offered.
  const suggestions =
    chosen.length && !tapped ? birthdays.filter(({ person }) => chosen.includes(person.id)).slice(0, 3) : nearest;
  const whom = draft.to === "family" ? "the family" : namesOf(draft.recipients) || "them";
  return (
    <>
      <div className="grid gap-4">
        <h3 className="text-2xl text-ink">When should it open?</h3>
        <DateInput
          label="The day it opens"
          min={today}
          max="2100-12-31"
          className="w-full"
          value={draft.opensOn}
          error={problems.opensOn}
          onChange={(opensOn) => change({ opensOn })}
        />
        {suggestions.length > 0 && (
          <div role="group" aria-labelledby={`${id}-birthdays`} className="flex flex-wrap gap-2">
            <p id={`${id}-birthdays`} className="w-full text-ink-soft">
              Or choose a birthday
            </p>
            {suggestions.map(({ person, day }) => (
              <button
                key={person.id}
                type="button"
                aria-pressed={draft.opensOn === day}
                onClick={() =>
                  change({
                    opensOn: day,
                    ...(draft.recipients.length && !tapped ? {} : { to: "chosen" as const, recipients: [person.id] }),
                  })
                }
                className="inline-flex min-h-tap cursor-pointer items-center rounded-full border-2 border-line-strong bg-paper px-4 text-left text-ink transition-colors hover:border-forest aria-pressed:border-forest aria-pressed:bg-sage-light aria-pressed:text-forest"
              >
                <span>
                  {person.firstName} turns 18 <span className="text-ink-soft lining-nums">· {formatDate(day)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <Recipients draft={draft} change={change} problems={problems} />

      <fieldset className="grid gap-3">
        <legend className="mb-3 font-display text-2xl text-ink">Until then</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              tell: true,
              title: "Let them know something is waiting",
              text: "They see a sealed envelope with your name and the day it opens.",
            },
            { tell: false, title: "Keep it a surprise", text: "Nothing shows until the day it opens." },
          ].map((option) => {
            const on = draft.tell === option.tell;
            return (
              <label
                key={option.title}
                className={cn(
                  "grid cursor-pointer content-start gap-1 rounded-xl border-2 bg-paper p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest",
                  pickState(on),
                )}
              >
                <input
                  type="radio"
                  name={`${id}-tell`}
                  checked={on}
                  onChange={() => change({ tell: option.tell })}
                  className="sr-only"
                />
                <span className="flex items-start gap-3 font-medium text-ink">
                  {/* Level with the first line of the title, however many it takes. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-[calc((1lh-1.25rem)/2)] size-5 shrink-0 rounded-full border-2",
                      on ? "border-forest bg-forest shadow-[inset_0_0_0_3px_var(--color-paper)]" : "border-line-strong",
                    )}
                  />
                  {option.title}
                </span>
                <span className="pl-8 text-ink-soft">{option.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {draft.opensOn > today && (
        <p className="border-t border-gold/40 pt-5 font-display text-[1.5rem] leading-snug text-walnut italic">
          Sealed until {formatDate(draft.opensOn)}.{" "}
          {draft.tell
            ? `${whom.charAt(0).toUpperCase()}${whom.slice(1)} will know a memory from you is waiting.`
            : `It will be a surprise for ${whom}.`}
        </p>
      )}
    </>
  );
}

const steps = [
  "It stays sealed. Nobody sees it, or knows it is there.",
  "When the time comes, one of your trusted contacts lets us know.",
  "We check, and then give it, with care, to the people you chose.",
];

function AfterPassing({ draft, change, problems }: Omit<Props, "today">) {
  const { trusted: ids } = useSettings();
  const trusted = ids.map((id) => getPerson(id)?.firstName).filter(Boolean);
  return (
    <>
      <div className="grid gap-4">
        <h3 className="text-2xl text-ink">How it works</h3>
        <ol className="grid gap-3">
          {steps.map((step, i) => (
            <li key={step} className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-gold font-display text-xl text-walnut lining-nums"
              >
                {i + 1}
              </span>
              <span className="pt-1 text-ink">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <Recipients draft={draft} change={change} problems={problems} />

      {trusted.length ? (
        <p className="flex items-start gap-3 text-ink">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-forest" />
          Your trusted contacts: {trusted.join(", ")}.
        </p>
      ) : (
        <div className="grid justify-items-start gap-4 rounded-lg border-2 border-walnut/40 bg-paper p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-walnut" />
            <p className="text-ink">
              <span className="font-medium">You have not chosen trusted contacts yet.</span> They are the people who let
              us know when the time has come.
            </p>
          </div>
          <Link
            href="/settings#trusted-contacts"
            className="inline-flex min-h-13 items-center justify-center rounded-full bg-forest px-6 font-medium text-on-forest transition-colors hover:bg-forest-deep max-sm:w-full sm:ml-9"
          >
            Choose trusted contacts
          </Link>
        </div>
      )}
    </>
  );
}
