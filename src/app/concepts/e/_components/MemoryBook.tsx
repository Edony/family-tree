"use client";

import { Lock, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import { memories, people } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, getPerson, groupByDecade, yearOf } from "@/lib/memories";

function agesAt(memory: Memory) {
  const year = yearOf(memory.date);
  return memory.peopleIds
    .map(getPerson)
    .filter((p) => p.born <= year && (!p.died || p.died >= year))
    .map((p) => ({ person: p, age: year - p.born }));
}

function Faces({ memory, size = 26 }: { memory: Memory; size?: number }) {
  return (
    <span className="flex -space-x-2">
      {memory.peopleIds.slice(0, 5).map((id) => (
        <span key={id} className="block overflow-hidden rounded-full ring-2 ring-e-cream" style={{ width: size, height: size }}>
          <Photo id={getPerson(id).photo} sizes={`${size}px`} className="h-full w-full object-cover" />
        </span>
      ))}
    </span>
  );
}

function Card({ memory, onOpen }: { memory: Memory; onOpen: () => void }) {
  if (memory.sealed) {
    return (
      <div className="relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#dcc8a3,#c9ae80)] text-center shadow-[0_20px_40px_-26px_rgb(60_40_20/0.7)]">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#c23a3f,#7d1320)] shadow-[0_4px_10px_rgb(60_10_10/0.4)]">
          <Lock aria-hidden className="h-5 w-5 text-[#f3c9c0]" />
        </span>
        <p className="mt-3 px-4 font-e-display text-[1.25rem] leading-tight text-[#3b2a1a]">{memory.title}</p>
        <p className="mt-1 font-e-hand text-[1.2rem] text-[#6b4c35]">Opens in 2036</p>
      </div>
    );
  }
  return (
    <button type="button" onClick={onOpen} className="group block w-full text-left">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-e-sand shadow-[0_20px_40px_-26px_rgb(60_40_20/0.7)]">
        <Photo
          id={memory.cover}
          sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 90vw"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-e-linen/90 px-3 py-0.5 font-e-hand text-[1.2rem] leading-snug text-e-clay">
          {yearOf(memory.date)}
        </span>
        {memory.privacy === "private" ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-e-night/75 px-3 py-1 text-[12px] font-semibold text-e-linen">
            <Lock aria-hidden className="h-3 w-3" /> Only you
          </span>
        ) : null}
      </span>
      <span className="mt-3 flex items-start justify-between gap-3 px-1">
        <span className="font-e-display text-[1.35rem] leading-[1.12] text-e-ink group-hover:text-e-forest">{memory.title}</span>
        <Faces memory={memory} />
      </span>
    </button>
  );
}

/** One memory, opened up: the photograph large, a few words, and who was there. */
function Opened({ memory, onClose }: { memory: Memory; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-e-night/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={memory.title}
        onClick={(e) => e.stopPropagation()}
        className="e-rise relative max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] bg-e-linen sm:rounded-[28px]"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <Photo id={memory.cover} sizes="768px" className="e-develop-in h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,transparent,rgb(14_31_23/0.75))]" />
          <p className="absolute bottom-5 left-6 font-e-display text-[3.4rem] leading-none text-e-linen sm:left-9 sm:text-[4.4rem]">
            {yearOf(memory.date)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-e-night/60 text-e-linen hover:bg-e-night"
        >
          <X aria-hidden className="h-5 w-5" />
        </button>
        <div className="px-6 pb-9 pt-6 sm:px-9">
          <h2 className="font-e-display text-[2.2rem] leading-[1.05] text-e-ink">{memory.title}</h2>
          <p className="mt-1.5 text-[15px] text-e-soft">
            {formatDate(memory.date)} &middot; {memory.place}
          </p>
          <p className="mt-5 font-e-display text-[1.35rem] italic leading-snug text-e-ink/85">&ldquo;{memory.excerpt}&rdquo;</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {agesAt(memory).map(({ person, age }) => (
              <li key={person.id} className="flex items-center gap-2 rounded-full bg-e-cream py-1 pl-1 pr-3.5 text-[15px] text-e-ink">
                <span className="block h-8 w-8 overflow-hidden rounded-full">
                  <Photo id={person.photo} sizes="32px" className="h-full w-full object-cover" />
                </span>
                {person.firstName}, <span className="text-e-clay">{age === 0 ? "newborn" : age}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/**
 * The whole family timeline, built to grow: memories grouped by decade,
 * a bar to jump between decades, faces to show one person's story, and
 * each memory opening up when you tap it.
 */
export function MemoryBook() {
  const [who, setWho] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeDecade, setActiveDecade] = useState<number | null>(null);

  const list = memories.filter((m) => !who || m.peopleIds.includes(who));
  const decades = groupByDecade(list);
  const opened = memories.find((m) => m.id === openId);
  const decadeKey = decades.map((d) => d.decade).join(",");

  // Light up the decade you are looking at.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-decade]");
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActiveDecade(Number(top.target.getAttribute("data-decade")));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [decadeKey]);

  return (
    <div className="pb-24">
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-10 sm:pt-16">
        <h1 className="font-e-display text-[clamp(2.8rem,6.5vw,5rem)] leading-[1] tracking-[-0.01em] text-e-ink">
          Our <em className="text-e-clay">timeline</em>
        </h1>

        {/* Whose story */}
        <div className="mt-8 flex gap-3 overflow-x-auto pb-2" role="group" aria-label="Show one person's memories">
          <button
            type="button"
            onClick={() => setWho(null)}
            aria-pressed={who === null}
            className={`flex h-14 shrink-0 items-center rounded-full px-5 text-[15px] font-semibold transition-colors ${
              who === null ? "bg-e-forest text-e-linen" : "bg-e-linen text-e-ink hover:bg-e-sand"
            }`}
          >
            Everyone
          </button>
          {people.map((person) => (
            <button
              key={person.id}
              type="button"
              onClick={() => setWho(who === person.id ? null : person.id)}
              aria-pressed={who === person.id}
              title={person.firstName}
              className="flex shrink-0 flex-col items-center gap-1"
            >
              <span
                className={`block h-14 w-14 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-e-cream transition-all ${
                  who === person.id ? "ring-e-clay" : "ring-transparent opacity-80 hover:opacity-100"
                } ${person.died ? "grayscale" : ""}`}
              >
                <Photo id={person.photo} sizes="56px" className="h-full w-full object-cover" />
              </span>
              <span className="text-[12px] text-e-soft">{person.firstName}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Jump between decades */}
      <nav
        aria-label="Decades"
        className="sticky top-[calc(var(--proto-bar)+64px)] z-30 mt-6 border-y border-e-sand bg-e-cream/95 backdrop-blur"
      >
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 sm:px-8">
          {decades.map((d) => (
            <li key={d.decade}>
              <a
                href={`#decade-${d.decade}`}
                className={`relative inline-flex min-h-[48px] items-center px-3 font-e-display text-[1.25rem] transition-colors ${
                  activeDecade === d.decade ? "text-e-clay" : "text-e-soft hover:text-e-ink"
                }`}
              >
                {d.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 bottom-2 h-[2px] rounded-full bg-e-gold transition-transform duration-300 ${
                    activeDecade === d.decade ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* The decades, with a gold thread down the side */}
      <div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <span aria-hidden className="absolute bottom-0 left-[29px] top-0 w-px bg-[linear-gradient(180deg,var(--e-gold),rgb(201_164_92/0.2))] sm:left-[49px]" />
        {decades.map((d) => {
          const count = d.years.reduce((sum, y) => sum + y.memories.length, 0);
          return (
            <section
              key={d.decade}
              id={`decade-${d.decade}`}
              data-decade={d.decade}
              aria-label={d.label}
              className="relative scroll-mt-[calc(var(--proto-bar)+130px)] pb-6 pl-10 pt-12 sm:pl-14"
            >
              <span aria-hidden className="absolute left-[3px] top-[3.6rem] h-3 w-3 rounded-full border-2 border-e-gold bg-e-cream sm:left-[3px]" />
              <h2 className="flex items-baseline gap-3 font-e-display text-[2.6rem] leading-none text-e-ink sm:text-[3.2rem]">
                {d.label}
                <span className="font-e-hand text-[1.3rem] text-e-gold-deep">{count}</span>
              </h2>
              <ul className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                {d.years.flatMap((y) => y.memories).map((memory) => (
                  <li key={memory.id}>
                    <Card memory={memory} onOpen={() => setOpenId(memory.id)} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {opened ? <Opened memory={opened} onClose={() => setOpenId(null)} /> : null}
    </div>
  );
}
