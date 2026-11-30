import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { home } from "@/data/family";
import { currentUser, formatDate, getMemory, getPerson, todayLabel } from "@/lib/memories";
import { CButton, CLabel, CShell, CTile } from "../_components/ui";

export const metadata: Metadata = { title: "Home" };

export default function HomeC() {
  const waiting = getMemory(home.waiting.memoryId);
  const onThisDay = getMemory(home.onThisDay.memoryId);
  const [lead, ...rest] = home.latestIds.map((id) => getMemory(id));

  return (
    <CShell active="home">
      {/* The newest memory fills the screen */}
      <section className="relative flex min-h-[82svh] items-end">
        <Photo id={lead.cover} sizes="100vw" eager className="absolute inset-0 h-full w-full object-cover" />
        <div className="c-scrim-deep absolute inset-0" aria-hidden />
        <div className="relative z-10 w-full px-5 pb-10 pt-40 sm:px-10 sm:pb-14">
          <p className="text-[19px] text-c-ink/90 sm:text-[21px]">
            Welcome home, {currentUser.firstName}. <span className="text-c-ink/70">{todayLabel()}</span>
          </p>
          <CLabel className="mt-8 text-c-accent">The newest memory &middot; {lead.added}</CLabel>
          <h1 className="mt-3 max-w-4xl text-[2.6rem] font-light leading-[1.04] tracking-tight sm:text-[4.5rem]">
            {lead.title}
          </h1>
          <p className="mt-3 text-c-ink/85">
            {formatDate(lead.date)} &middot; {lead.place}
          </p>
          <CButton href={conceptHref("c", "memory", lead.id)} className="mt-7 w-full sm:w-auto">
            Open this memory
          </CButton>
        </div>
      </section>

      {/* A memory is waiting for you */}
      <section className="px-5 pt-10 sm:px-10 sm:pt-14">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-[1.5rem] border border-c-accent/70 bg-c-raise p-7 sm:p-10 lg:flex-row lg:items-center lg:gap-12">
          <div className="flex-1">
            <CLabel className="text-c-accent">{home.waiting.from}</CLabel>
            <h2 className="mt-3 text-[2rem] font-light leading-tight tracking-tight sm:text-[2.75rem]">
              {home.waiting.title}
            </h2>
            <p className="mt-3 max-w-2xl text-c-muted">{home.waiting.text}</p>
          </div>
          <CButton href={conceptHref("c", "memory", waiting.id)} variant="accent" className="w-full shrink-0 lg:w-auto">
            Open the letter
          </CButton>
        </div>
      </section>

      {/* On this day */}
      <section className="pt-16 sm:pt-24">
        <CLabel className="px-5 sm:px-10">On this day</CLabel>
        <Link
          href={conceptHref("c", "memory", onThisDay.id)}
          className="group relative mt-4 block aspect-[4/5] overflow-hidden sm:aspect-[21/9]"
        >
          <Photo
            id={onThisDay.cover}
            sizes="100vw"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <span className="c-scrim absolute inset-0" aria-hidden />
          <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-10">
            <span className="block text-[21px] font-light text-c-accent sm:text-[26px]">{home.onThisDay.label}</span>
            <span className="mt-1 block text-[2.2rem] font-light leading-[1.08] tracking-tight sm:text-[3.75rem]">
              {onThisDay.title}
            </span>
            <span className="mt-2 block text-c-ink/85">
              {formatDate(onThisDay.date)} &middot; told by {getPerson(onThisDay.authorId).firstName}
            </span>
          </span>
        </Link>
      </section>

      {/* Story prompt */}
      <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:py-32">
        <CLabel>{home.storyPrompt.kicker}</CLabel>
        <h2 className="mt-6 text-[2.5rem] font-light leading-[1.08] tracking-tight sm:text-[4.5rem]">
          {home.storyPrompt.question}
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-c-muted">{home.storyPrompt.hint}</p>
        <CButton variant="ghost" className="mt-8 w-full sm:w-auto">
          Tell this story
        </CButton>
      </section>

      {/* Latest memories as a wall of photographs */}
      <section>
        <CLabel className="px-5 sm:px-10">Latest family memories</CLabel>
        <div className="mt-4 grid auto-rows-[62vw] grid-cols-2 gap-1 sm:auto-rows-[21rem] lg:auto-rows-[27rem] lg:grid-cols-3">
          {rest.map((memory, index) => (
            <CTile
              key={memory.id}
              memory={memory}
              className={index === 0 ? "col-span-2" : ""}
              compact={index !== 0}
              sizes={index === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
            />
          ))}
        </div>
        <div className="px-5 pt-10 text-center">
          <CButton href={conceptHref("c", "timeline")} variant="ghost" className="w-full sm:w-auto">
            See the whole timeline
          </CButton>
        </div>
      </section>
    </CShell>
  );
}
