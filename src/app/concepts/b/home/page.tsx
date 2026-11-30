import type { Metadata } from "next";
import { ArrowRight, CalendarHeart, Mail, MessageCircleQuestion, PenLine } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { home } from "@/data/family";
import { currentUser, formatDate, getMemory, getPerson, todayLabel } from "@/lib/memories";
import { BAvatar, BButton, BMemoryCard, BShell } from "../_components/ui";

export const metadata: Metadata = { title: "Home" };

export default function HomeB() {
  const waiting = getMemory(home.waiting.memoryId);
  const onThisDay = getMemory(home.onThisDay.memoryId);
  const onThisDayAuthor = getPerson(onThisDay.authorId);
  const latest = home.latestIds.map((id) => getMemory(id));

  return (
    <BShell active="home">
      <p className="text-[16px] font-semibold text-b-muted">{todayLabel()}</p>
      <h1 className="mt-1 text-[2.2rem] font-extrabold leading-tight tracking-tight sm:text-[2.9rem]">
        Good to see you, {currentUser.firstName}
      </h1>

      <div className="mt-8 grid gap-5 lg:grid-cols-5">
        {/* A memory is waiting for you */}
        <section className="flex flex-col rounded-[1.75rem] bg-b-accent p-7 text-white shadow-b-card sm:p-9 lg:col-span-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Mail className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-5 text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2.1rem]">
            {home.waiting.title}
          </h2>
          <p className="mt-3 max-w-lg text-[18px] text-white/90">{home.waiting.text}</p>
          <p className="mt-2 text-[15px] font-semibold text-white/75">{home.waiting.from}</p>
          <div className="mt-auto pt-7">
            <BButton href={conceptHref("b", "memory", waiting.id)} variant="white" className="w-full sm:w-auto">
              Open your letter
            </BButton>
          </div>
        </section>

        {/* Story prompt */}
        <section className="flex flex-col rounded-[1.75rem] bg-b-accent-soft p-7 sm:p-9 lg:col-span-2">
          <p className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.08em] text-b-accent-deep">
            <MessageCircleQuestion className="h-5 w-5" aria-hidden />
            {home.storyPrompt.kicker}
          </p>
          <h2 className="mt-4 text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2rem]">
            {home.storyPrompt.question}
          </h2>
          <p className="mt-3 text-b-ink/80">{home.storyPrompt.hint}</p>
          <div className="mt-auto pt-7">
            <BButton icon={PenLine} className="w-full sm:w-auto">
              Tell this story
            </BButton>
          </div>
        </section>

        {/* On this day */}
        <section className="grid overflow-hidden rounded-[1.75rem] bg-b-card shadow-b-card sm:grid-cols-2 lg:col-span-5">
          <Link href={conceptHref("b", "memory", onThisDay.id)} className="relative block aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-[320px]">
            <Photo
              id={onThisDay.cover}
              sizes="(min-width: 1024px) 500px, (min-width: 640px) 50vw, 100vw"
              eager
              className="absolute inset-0 h-full w-full object-cover"
            />
          </Link>
          <div className="flex flex-col justify-center p-7 sm:p-9">
            <p className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.08em] text-b-accent">
              <CalendarHeart className="h-5 w-5" aria-hidden />
              On this day
            </p>
            <p className="mt-3 text-[16px] font-semibold text-b-muted">
              {home.onThisDay.label} &middot; {formatDate(onThisDay.date)}
            </p>
            <h2 className="mt-1 text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2.1rem]">
              {onThisDay.title}
            </h2>
            <p className="mt-3 text-b-muted">{onThisDay.excerpt}</p>
            <div className="mt-5 flex items-center gap-3 text-[16px]">
              <BAvatar person={onThisDayAuthor} />
              <span className="font-semibold">Shared by {onThisDayAuthor.firstName}</span>
            </div>
            <div className="mt-6">
              <BButton href={conceptHref("b", "memory", onThisDay.id)} variant="soft" className="w-full sm:w-auto">
                Read this memory
              </BButton>
            </div>
          </div>
        </section>
      </div>

      {/* Latest memories */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2.1rem]">
            Latest from the family
          </h2>
          <Link
            href={conceptHref("b", "timeline")}
            className="hidden min-h-[48px] items-center gap-2 rounded-full px-4 text-[17px] font-bold text-b-accent-deep hover:bg-b-accent-soft sm:inline-flex"
          >
            Whole timeline <ArrowRight className="h-5 w-5" aria-hidden />
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((memory) => (
            <BMemoryCard key={memory.id} memory={memory} />
          ))}
        </div>
        <BButton href={conceptHref("b", "timeline")} variant="outline" className="mt-6 w-full sm:hidden">
          See the whole timeline
        </BButton>
      </section>
    </BShell>
  );
}
