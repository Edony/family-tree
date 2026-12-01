"use client";

import Link from "next/link";
import { conceptHref } from "@/config/concepts";
import { useRef, useState } from "react";
import { house, rooms } from "./content";
import { Scene, StoryCard, useSize } from "./scene";
import type { Story } from "./scene";

const home = conceptHref("f", "home");

const hallway = rooms.find((r) => r.id === "hallway")!;

/** Renders "*story*" in italic brass. */
function Title({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((part, i) =>
          part.startsWith("*") ? (
            <em key={i} className="text-f-brass-light">
              {part.slice(1, -1)}
            </em>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
    </>
  );
}

export { Title };

/**
 * The opening: a real hallway wall of old frames, with the family's own
 * photographs hanging in them. Tap one to hear its story.
 */
export function HallwayHero() {
  const ref = useRef<HTMLElement>(null);
  const size = useSize(ref, { w: 1280, h: 720 });
  const [story, setStory] = useState<Story | null>(null);

  return (
    <section
      ref={ref}
      aria-label="The hallway"
      className="relative h-[calc(100svh-var(--proto-bar))] min-h-[600px] overflow-clip bg-f-dark text-f-cream"
    >
      <Scene room={hallway} size={size} priority onStory={setStory} />

      {/* shade at the top and bottom, so the words can be read */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[linear-gradient(180deg,rgb(20_12_8/0.8),transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(0deg,rgb(20_12_8/0.95),rgb(20_12_8/0.6)_45%,transparent)]"
      />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-6">
        <p className="font-f-title text-[1.6rem] italic leading-none text-f-brass-light sm:text-[1.9rem]">
          Family Tree
        </p>
        <nav aria-label="Account" className="flex items-center gap-3 sm:gap-5">
          <Link
            href={home}
            className="hidden min-h-[44px] items-center font-f-body text-[16px] italic text-f-cream/80 hover:text-f-cream sm:inline-flex"
          >
            {house.login}
          </Link>
          <Link
            href={home}
            className="f-brassplate inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[3px] px-4 font-f-type text-[12px] uppercase tracking-[0.14em]"
          >
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">{house.cta}</span>
          </Link>
        </nav>
      </header>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-8 sm:px-8 sm:pb-12">
        <h1 className="max-w-[16ch] font-f-title text-[clamp(2.4rem,5.6vw,4.8rem)] leading-[1.02] text-f-cream [text-shadow:0_2px_20px_rgb(0_0_0/0.6)]">
          <Title text={house.title} />
        </h1>
        <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-5">
          <Link
            href={home}
            className="f-brassplate inline-flex min-h-[52px] items-center rounded-[3px] px-6 font-f-type text-[13px] uppercase tracking-[0.15em]"
          >
            {house.cta}
          </Link>
        </div>
      </div>

      {story ? (
        <StoryCard
          story={story}
          onClose={() => setStory(null)}
          className="inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-10 sm:right-8 sm:w-[420px]"
        />
      ) : null}
    </section>
  );
}
