"use client";

import Image from "next/image";
import { useState } from "react";
import { getMemory } from "@/lib/memories";
import { key } from "./content";

const letter = getMemory("letter-for-helen-2017");
const [greeting, ...rest] = letter.story;
const body = rest.slice(0, -1);
const [signOff, signature] = rest[rest.length - 1].split("\n");

/**
 * The letter Arthur left for Helen, locked away until her sixtieth birthday.
 * Turn the key and it comes out, typed on his old machine.
 */
export function WaitingLetter() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      {!open ? (
        <div className="grid items-center gap-2 sm:grid-cols-[150px_1fr] sm:gap-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Turn the key and open the letter"
            className="group relative mx-auto block h-[170px] w-[150px] mix-blend-multiply"
          >
            <Image
              src={key.src}
              alt=""
              width={key.width}
              height={key.height}
              sizes="150px"
              className="absolute left-1/2 top-1/2 h-[150%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] transition-transform duration-700 ease-[cubic-bezier(0.3,0,0.2,1)] [filter:brightness(1.12)_contrast(1.15)_sepia(0.12)] [mask-image:radial-gradient(ellipse_40%_42%_at_50%_45%,#000_66%,transparent_100%)] group-hover:rotate-[-4deg]"
            />
          </button>
          <div>
            <p className="font-f-type text-[12px] uppercase tracking-[0.18em] text-f-ink-soft">
              Locked October 2017 · Opened today
            </p>
            <h2 className="mt-2 font-f-title text-[clamp(1.9rem,3vw,2.5rem)] leading-[1.05] text-f-ink">
              Your father left you <em className="text-[#8a5a2b]">a letter</em>.
            </h2>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="f-brassplate mt-5 inline-flex min-h-[48px] items-center rounded-[3px] px-5 font-f-type text-[12px] uppercase tracking-[0.15em]"
            >
              Turn the key
            </button>
          </div>
        </div>
      ) : (
        <article
          className="f-rise f-paper-card relative rounded-[2px] px-6 pb-7 pt-6 text-f-ink sm:px-9 sm:pt-8"
          aria-label={letter.title}
        >
          <p className="font-f-type text-[12px] uppercase tracking-[0.16em] text-f-ink-soft">
            {letter.place}
          </p>
          <div className="mt-4 space-y-3 font-f-type text-[14px] leading-[1.75] text-[#33231a] sm:text-[15px]">
            <p>{greeting}</p>
            {body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
            <p>{signOff}</p>
          </div>
          <p className="mt-1 font-f-hand text-[2rem] leading-none text-[#3b2a1a]">
            {signature}
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-5 inline-flex min-h-[44px] items-center font-f-body text-[16px] italic text-f-ink-soft underline decoration-f-brass/60 underline-offset-[5px] hover:text-f-ink"
          >
            Fold it away
          </button>
        </article>
      )}
    </div>
  );
}
