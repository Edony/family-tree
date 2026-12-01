"use client";

import { useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { chestPrints, house, rooms } from "./content";
import { Title } from "./HallwayHero";
import { Scene, StoryCard, useSize } from "./scene";
import type { Story } from "./scene";

const attic = rooms.find((r) => r.id === "attic")!;

/** Dust in the sunbeam: x, y in % of the photo, size in px, seconds. */
const dust: [number, number, number, number][] = [
  [28, 44, 2, 14],
  [33, 47.5, 3, 18],
  [38, 43, 2, 16],
  [42, 46.5, 2.5, 21],
  [47, 44.5, 2, 15],
  [51, 48, 3, 19],
  [55, 43.5, 2, 17],
  [59, 46, 2.5, 22],
  [63, 44, 2, 16],
  [67, 47, 3, 20],
  [71, 45, 2, 18],
  [36, 50, 2, 23],
  [45, 49.5, 2.5, 17],
  [57, 50.5, 2, 20],
  [64, 49, 2, 15],
  [74, 48.5, 2.5, 21],
];

/** How each print lies in the little spread. */
const spread = [
  { turn: -9, drop: 10 },
  { turn: 3, drop: 0 },
  { turn: 11, drop: 14 },
];

/**
 * Up in the attic: the real chest under the window, in the sun, with the dust
 * turning slowly. Beside it, three of the old prints that were inside. Pick
 * one up to read what is written about it.
 */
export function AtticChest() {
  const ref = useRef<HTMLDivElement>(null);
  const size = useSize(ref, { w: 820, h: 800 });
  const [picked, setPicked] = useState<number | null>(null);
  const story: Story | null =
    picked === null
      ? null
      : { title: chestPrints[picked].title, text: chestPrints[picked].text };

  return (
    <section
      id="attic"
      aria-labelledby="attic-title"
      className="relative flex scroll-mt-[var(--proto-bar)] flex-col overflow-clip bg-[#1c110a] text-f-cream md:block md:h-[clamp(640px,100svh,960px)]"
    >
      {/* the attic fills the phone; on a wider screen it opens out of the dark on the right */}
      <div
        ref={ref}
        className="relative h-[560px] overflow-clip md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[62%]"
      >
        <Scene room={attic} size={size} onStory={() => {}}>
          {dust.map(([x, y, s, t], i) => (
            <span
              key={i}
              aria-hidden
              className="f-dust"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: s,
                height: s,
                animationDuration: `${t}s`,
                animationDelay: `${-i * 1.7}s`,
              }}
            />
          ))}
        </Scene>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-px w-[34%] bg-[linear-gradient(90deg,#1c110a,rgb(28_17_10/0.6)_45%,transparent)] max-md:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-[linear-gradient(180deg,rgb(20_11_6/0.9),rgb(20_11_6/0.45)_55%,transparent)] md:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-[linear-gradient(0deg,#1c110a,transparent)] md:hidden"
        />

        {story ? (
          <StoryCard
            story={story}
            onClose={() => setPicked(null)}
            className="inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-8 sm:right-6 sm:w-[380px]"
          />
        ) : null}
      </div>

      {/* the words, and the prints from inside the chest: over the photo and below it on the phone, in the dark beside it on a wider screen */}
      <div className="contents md:absolute md:left-[5%] md:top-1/2 md:block md:w-[31%] md:-translate-y-1/2">
        <div className="pointer-events-none absolute inset-x-5 top-8 z-10 md:static">
          <h2
            id="attic-title"
            className="font-f-title text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.05] [text-shadow:0_2px_18px_rgb(0_0_0/0.6)]"
          >
            <Title text={house.chest.title} />
          </h2>
          <p className="mt-3 max-w-[30ch] font-f-body text-[1.1rem] italic text-f-cream/80 [text-shadow:0_1px_12px_rgb(0_0_0/0.7)] sm:text-[1.2rem]">
            {house.chest.text}
          </p>
        </div>

        <ul
          aria-label="From inside the chest"
          className="flex items-start justify-center px-5 pb-16 pt-2 md:mt-12 md:justify-start md:p-0"
        >
          {chestPrints.map((p, i) => {
            const at = spread[i];
            const up = picked === i;
            return (
              <li
                key={p.photo}
                className={`relative ${i > 0 ? "-ml-5 sm:-ml-3" : ""}`}
                style={{ zIndex: up ? 5 : i }}
              >
                <button
                  type="button"
                  onClick={() => setPicked(up ? null : i)}
                  aria-pressed={up}
                  aria-label={`${p.title}. Read what is written about it`}
                  className="f-loose relative block aspect-[4/5] w-[108px] transition-[rotate,translate,box-shadow] duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-2 sm:w-[128px]"
                  style={{
                    rotate: `${up ? 0 : at.turn}deg`,
                    translate: `0 ${up ? -18 : at.drop}px`,
                    boxShadow: up
                      ? "0 22px 34px -14px rgb(0 0 0 / 0.85)"
                      : "0 10px 18px -10px rgb(0 0 0 / 0.8)",
                  }}
                >
                  <Photo id={p.photo} sizes="128px" className="object-cover" />
                </button>
                <p
                  className="mt-5 w-[108px] text-center font-f-hand text-[1.05rem] leading-tight text-f-cream/70 sm:w-[128px]"
                  style={{
                    rotate: `${at.turn / 3}deg`,
                    translate: `0 ${at.drop}px`,
                  }}
                >
                  {p.caption}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
