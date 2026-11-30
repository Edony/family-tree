import type { Metadata } from "next";
import { Mail } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { family, home } from "@/data/family";
import { currentUser, formatDate, getMemory, getPerson, todayLabel, yearOf } from "@/lib/memories";
import { DButton, DLabel, DMemoryCard, DShell } from "../_components/ui";

export const metadata: Metadata = { title: "Home" };

export default function HomeD() {
  const waiting = getMemory(home.waiting.memoryId);
  const onThisDay = getMemory(home.onThisDay.memoryId);
  const yearsAgo = yearOf(family.today) - yearOf(onThisDay.date);
  const latest = home.latestIds.map((id) => getMemory(id));

  return (
    <DShell active="home">
      {/* Greeting on forest green */}
      <section className="bg-d-forest text-d-cream">
        <div className="mx-auto max-w-6xl px-5 pb-32 pt-10 sm:pb-36 sm:pt-14">
          <DLabel light>{todayLabel()}</DLabel>
          <h1 className="mt-5 font-d-display text-[3.2rem] font-medium leading-none tracking-tight sm:text-[4.75rem]">
            Welcome home, <em className="text-d-gold-light">{currentUser.firstName}</em>.
          </h1>
          <p className="mt-5 max-w-xl text-[19px] text-d-cream/85 sm:text-[20px]">
            Three new memories have been added this week, and one has been waiting just for you.
          </p>
        </div>
      </section>

      {/* Two cards that rest on the edge of the green */}
      <div className="mx-auto -mt-24 grid max-w-6xl gap-6 px-5 lg:grid-cols-5">
        <section className="rounded-[18px] border border-d-gold/70 bg-d-ivory p-7 shadow-d-card sm:p-10 lg:col-span-3">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-d-forest text-d-gold-light">
              <Mail className="h-6 w-6" strokeWidth={1.5} aria-hidden />
            </span>
            <DLabel>{home.waiting.from}</DLabel>
          </div>
          <h2 className="mt-5 font-d-display text-[2.3rem] font-semibold leading-[1.05] text-d-forest sm:text-[2.9rem]">
            {home.waiting.title}
          </h2>
          <p className="mt-3 max-w-lg text-d-soft">{home.waiting.text}</p>
          <DButton href={conceptHref("d", "memory", waiting.id)} className="mt-7 w-full sm:w-auto">
            Open the letter
          </DButton>
        </section>

        <section className="flex flex-col rounded-[18px] bg-d-sand p-7 sm:p-10 lg:col-span-2">
          <DLabel>{home.storyPrompt.kicker}</DLabel>
          <h2 className="mt-5 font-d-display text-[2.2rem] font-semibold italic leading-[1.08] text-d-forest sm:text-[2.6rem]">
            &ldquo;{home.storyPrompt.question}&rdquo;
          </h2>
          <p className="mt-3 text-d-ink/80">{home.storyPrompt.hint}</p>
          <div className="mt-auto pt-7">
            <DButton variant="outline" className="w-full sm:w-auto">
              Tell this story
            </DButton>
          </div>
        </section>
      </div>

      {/* On this day */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-20 sm:pt-28 lg:grid-cols-2 lg:gap-20">
        <Link href={conceptHref("d", "memory", onThisDay.id)} className="d-frame mx-3 block">
          <div className="aspect-[4/3] overflow-hidden rounded-[16px] bg-d-sand">
            <Photo
              id={onThisDay.cover}
              sizes="(min-width: 1024px) 520px, 100vw"
              eager
              className="h-full w-full object-cover"
            />
          </div>
        </Link>
        <div>
          <DLabel>On this day</DLabel>
          <p className="mt-4 flex items-baseline gap-4">
            <span className="font-d-display text-[6rem] font-medium leading-[0.8] text-d-gold sm:text-[7.5rem]">
              {yearsAgo}
            </span>
            <span className="font-d-display text-[1.7rem] font-medium italic leading-tight text-d-gold-deep">
              years ago
              <br />
              today
            </span>
          </p>
          <h2 className="mt-6 font-d-display text-[2.5rem] font-semibold leading-[1.05] text-d-forest sm:text-[3.2rem]">
            {onThisDay.title}
          </h2>
          <p className="mt-2 text-[17px] text-d-soft">
            {formatDate(onThisDay.date)} &middot; told by {getPerson(onThisDay.authorId).firstName}
          </p>
          <p className="mt-4 text-d-ink/85">{onThisDay.excerpt}</p>
          <DButton href={conceptHref("d", "memory", onThisDay.id)} variant="outline" className="mt-7 w-full sm:w-auto">
            Read this memory
          </DButton>
        </div>
      </section>

      {/* Latest memories */}
      <section className="mx-auto max-w-6xl px-5 pt-24 sm:pt-32">
        <div className="text-center">
          <DLabel center>Lately in the family</DLabel>
          <h2 className="mt-5 font-d-display text-[2.6rem] font-semibold leading-[1.05] text-d-forest sm:text-[3.5rem]">
            The latest family memories
          </h2>
        </div>
        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((memory) => (
            <DMemoryCard key={memory.id} memory={memory} />
          ))}
        </div>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <DButton>Add a memory</DButton>
          <DButton href={conceptHref("d", "timeline")} variant="outline">
            See the whole timeline
          </DButton>
        </div>
      </section>
    </DShell>
  );
}
