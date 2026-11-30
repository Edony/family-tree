import type { Metadata } from "next";
import { Mail } from "lucide-react";
import Link from "next/link";
import { conceptHref } from "@/config/concepts";
import { home } from "@/data/family";
import { currentUser, formatDate, getMemory, getPerson, todayLabel } from "@/lib/memories";
import { AButton, AKicker, AMemoryEntry, AOrnament, APrint, ATextLink, AShell } from "../_components/ui";

export const metadata: Metadata = { title: "Home" };

export default function HomeA() {
  const waiting = getMemory(home.waiting.memoryId);
  const onThisDay = getMemory(home.onThisDay.memoryId);
  const [lead, ...rest] = home.latestIds.map((id) => getMemory(id));

  return (
    <AShell active="home">
      {/* Greeting */}
      <section className="mx-auto max-w-4xl px-5 pt-12 text-center sm:pt-16">
        <AKicker>{todayLabel()}</AKicker>
        <h1 className="mt-4 font-a-display text-[2.8rem] leading-[1.05] tracking-tight sm:text-[4.25rem]">
          Welcome home, <em className="text-a-accent">{currentUser.firstName}</em>.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[20px] text-a-ink/85">
          Three new memories have been added to the album this week, and one has been waiting just for you.
        </p>
      </section>

      {/* A memory is waiting for you */}
      <section className="mx-auto mt-12 max-w-3xl px-5">
        <div className="border border-a-ink/70 bg-a-page p-1.5">
          <div className="border border-a-ink/30 px-6 py-9 text-center sm:px-12 sm:py-11">
            <Mail className="mx-auto h-8 w-8 text-a-accent" strokeWidth={1.25} aria-hidden />
            <h2 className="mt-4 font-a-display text-[1.9rem] leading-tight sm:text-[2.3rem]">
              {home.waiting.title}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-a-ink/85">{home.waiting.text}</p>
            <p className="mt-3 text-[16px] italic text-a-soft">{home.waiting.from}</p>
            <AButton href={conceptHref("a", "memory", waiting.id)} className="mt-7 w-full sm:w-auto">
              Open the letter
            </AButton>
          </div>
        </div>
      </section>

      {/* On this day */}
      <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-24">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <Link href={conceptHref("a", "memory", onThisDay.id)} className="lg:col-span-7">
            <APrint id={onThisDay.cover} ratio="aspect-[4/3]" sizes="(min-width: 1024px) 640px, 100vw" eager />
          </Link>
          <div className="lg:col-span-5">
            <AKicker className="text-a-accent">On this day &middot; {home.onThisDay.label}</AKicker>
            <h2 className="mt-4 font-a-display text-[2.2rem] leading-[1.1] sm:text-[3rem]">{onThisDay.title}</h2>
            <p className="mt-2 text-[17px] italic text-a-soft">
              {formatDate(onThisDay.date)} &middot; told by {getPerson(onThisDay.authorId).firstName}
            </p>
            <p className="mt-5 text-a-ink/85">{onThisDay.excerpt}</p>
            <div className="mt-4">
              <ATextLink href={conceptHref("a", "memory", onThisDay.id)}>Read this memory</ATextLink>
            </div>
          </div>
        </div>
      </section>

      {/* Story prompt */}
      <section className="mt-20 border-y border-a-rule bg-a-page sm:mt-24">
        <div className="mx-auto max-w-3xl px-5 py-14 text-center sm:py-20">
          <AKicker>{home.storyPrompt.kicker}</AKicker>
          <h2 className="mt-5 font-a-display text-[2.4rem] italic leading-[1.1] sm:text-[3.6rem]">
            &ldquo;{home.storyPrompt.question}&rdquo;
          </h2>
          <p className="mt-5 text-a-ink/85">{home.storyPrompt.hint}</p>
          <AButton className="mt-7 w-full sm:w-auto">Tell this story</AButton>
          <p className="mt-6 text-[16px] italic text-a-soft">
            <Link
              href={conceptHref("a", "memory", home.storyPrompt.answeredMemoryId)}
              className="underline decoration-a-rule underline-offset-4 hover:text-a-ink"
            >
              {home.storyPrompt.answeredBy}
            </Link>
          </p>
        </div>
      </section>

      {/* Latest memories */}
      <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-24">
        <div className="text-center">
          <AKicker>Lately in the album</AKicker>
          <h2 className="mt-3 font-a-display text-[2.2rem] leading-tight sm:text-[3rem]">The latest family memories</h2>
        </div>
        <AOrnament className="mt-8" />

        <div className="mt-12 grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AMemoryEntry memory={lead} large />
            <p className="mt-2 text-[16px] italic text-a-soft">{lead.added}</p>
          </div>
          <div className="grid gap-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {rest.slice(0, 2).map((memory) => (
              <AMemoryEntry key={memory.id} memory={memory} />
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.slice(2).map((memory) => (
            <AMemoryEntry key={memory.id} memory={memory} />
          ))}
        </div>

        <div className="mt-14 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
          <AButton>Add a memory</AButton>
          <AButton href={conceptHref("a", "timeline")} variant="outline">
            See the whole timeline
          </AButton>
        </div>
      </section>
    </AShell>
  );
}
