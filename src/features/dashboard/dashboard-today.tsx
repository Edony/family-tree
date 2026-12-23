"use client";

import { Feather } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, ButtonLink } from "@/components/ui";
import { prompts } from "@/data/mock-activity";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { cn } from "@/lib/cn";
import { dayAndMonth } from "@/lib/dates";
import { useNow, useToday } from "@/lib/use-today";
import { AskSomeone } from "./ask-someone";
import { comingUp, onThisDay } from "./dashboard-data";
import { SectionHead } from "./section-head";

/* The parts of Home that depend on the time, read on the member's own device. */

/** "Good morning", "Good afternoon" or "Good evening", by the member's own clock. */
export function PartOfDay() {
  const hour = useNow().getHours();
  return hour >= 4 && hour < 12 ? "Good morning" : hour >= 12 && hour < 18 ? "Good afternoon" : "Good evening";
}

/** Memories from this same day in earlier years. Shown only when there are some. */
export function OnThisDay() {
  const today = useToday();
  const memories = onThisDay(today);
  if (memories.length === 0) return null;
  const year = Number(today.slice(0, 4));
  return (
    <section aria-labelledby="on-this-day">
      <SectionHead id="on-this-day" title="On this day" />
      <ul className="grid gap-6 border-t border-ink pt-6 md:grid-cols-2">
        {memories.map((memory) => {
          const then = Number(memory.eventDate.slice(0, 4));
          const ago = year - then;
          return (
            <li key={memory.id}>
              <Link
                href={`/memories/${memory.id}`}
                className="group grid grid-cols-[7rem_1fr] items-center gap-5 sm:grid-cols-[8.5rem_1fr]"
              >
                <span className="relative block h-24 overflow-hidden bg-linen sm:h-28">
                  {memory.photo && (
                    <Image
                      src={memory.photo.src}
                      alt={memory.photo.alt}
                      fill
                      sizes="(min-width: 640px) 136px, 112px"
                      className="object-cover object-[50%_30%] sepia-20"
                    />
                  )}
                </span>
                <span>
                  <span className="block font-display text-2xl leading-[1.15] text-ink group-hover:text-forest">
                    {memory.title}
                  </span>
                  <span className="mt-1.5 block text-ink-soft lining-nums">
                    {then} · {ago === 1 ? "a year ago" : `${ago} years ago`}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const inDays = (days: number) => (days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`);

/**
 * The concept's "Coming up": what is kept for this member and when it opens, and the family's next birthdays. On the
 * birthday of someone who has passed away, a way to add a memory of them.
 */
export function ComingUp() {
  const today = useToday();
  const items = comingUp(today);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="coming-up">
      <SectionHead id="coming-up" title="Coming up" />
      <ul className="border-t border-ink">
        {items.map((item) => {
          const { day, month } = dayAndMonth(item.on);
          return (
            <li
              key={item.key}
              className="grid grid-cols-[3rem_auto_1fr] items-center gap-3.5 border-b border-line py-4 sm:grid-cols-[3.25rem_auto_1fr]"
            >
              <span className="text-center leading-none">
                <b className="block font-display text-[1.875rem] font-normal text-forest lining-nums">{day}</b>
                <span className="text-sm font-semibold tracking-[0.14em] text-walnut uppercase">{month}</span>
              </span>
              <Avatar
                name={`${item.person.firstName} ${item.person.lastName}`}
                photo={item.person.photo}
                size="sm"
                decorative
                className="ring-1 ring-line ring-offset-2 ring-offset-paper"
              />
              <span>
                <strong
                  className={cn(
                    "block font-display text-[1.3125rem] leading-[1.15] font-medium",
                    item.kept ? "text-forest" : "text-ink",
                  )}
                >
                  {item.title}
                </strong>
                <span className="mt-0.5 block text-ink-soft">{inDays(item.inDays)}</span>
                {item.remembered && (
                  <Link
                    href={`${ADD_MEMORY}?with=${item.person.id}`}
                    className="mt-1 inline-flex min-h-tap items-center font-medium text-forest underline decoration-gold underline-offset-6 hover:decoration-forest"
                  >
                    Add a memory of {item.person.firstName}
                  </Link>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Holds the place of "Coming up" until the day is known, so nothing under it moves. */
export function ComingUpWaiting() {
  return (
    <div aria-hidden="true">
      <SectionHead id="coming-up-waiting" title="Coming up" />
      <ul className="border-t border-ink">
        {[1, 2, 3].map((row) => (
          <li key={row} className="border-b border-line py-4">
            <span className="block text-[1.3125rem] leading-[1.15]">&nbsp;</span>
            <span className="mt-0.5 block">&nbsp;</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * One question a day, to help someone start writing. It opens Add memory with the question as the title, or goes to
 * someone else in the family to answer.
 */
export function StoryPrompt() {
  const today = useToday();
  const day = Math.floor(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10)) / 86_400_000);
  const question = prompts[day % prompts.length];
  return (
    <section
      aria-labelledby="story-prompt"
      className="grid gap-x-6 gap-y-5 border border-line bg-paper px-6 py-6 sm:max-[88rem]:grid-cols-[1fr_auto] sm:max-[88rem]:items-center"
    >
      <div className="flex items-start gap-4">
        <Feather aria-hidden="true" className="mt-1 size-7 shrink-0 text-walnut" strokeWidth={1.5} />
        <h2 id="story-prompt" className="font-display text-[1.625rem] leading-tight text-balance text-ink italic">
          {question}
        </h2>
      </div>
      {/* Side by side, short enough to fit beside each other in the narrow column too; on a phone they share the width. */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] gap-2 whitespace-nowrap sm:flex sm:flex-wrap">
        <ButtonLink href={`${ADD_MEMORY}?title=${encodeURIComponent(question)}`} variant="outline" className="px-4!">
          Write it
        </ButtonLink>
        <AskSomeone question={question} className="px-4!" />
      </div>
    </section>
  );
}
