"use client";

import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { album } from "./content";
import { Emphasis, useReducedMotion } from "./ui";

const n = album.photos.length;
/** Positions 1..LEFT wait in the left pile; the rest are in the right pile. */
const LEFT = Math.floor((n - 1) / 2);

/**
 * The family album: two piles of prints seen at an angle. One photograph at
 * a time lifts off the left pile, comes to the middle, rests there, and
 * drops onto the right pile.
 */
export function Album() {
  const reducedMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 1100, h: 620 });
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || held) return;
    const timer = window.setTimeout(() => setStep((s) => s + 1), album.everyMs);
    return () => window.clearTimeout(timer);
  }, [step, reducedMotion, held]);

  const wide = box.w >= 700;
  const card = wide ? Math.max(170, box.w * 0.15) : box.w * 0.3; // width of a print in a pile
  const big = wide ? Math.min(760, box.w * 0.42) : box.w * 0.74; // width in the middle
  const left = { x: box.w * (wide ? 0.17 : 0.2), y: box.h * (wide ? 0.7 : 0.78) };
  const right = { x: box.w * (wide ? 0.83 : 0.8), y: box.h * (wide ? 0.32 : 0.24) };
  const centre = { x: box.w / 2, y: box.h * 0.54 };

  function place(pos: number) {
    if (pos === 0) {
      return {
        transform: `translate3d(${centre.x}px, ${centre.y}px, 0) translate(-50%, -50%) rotateY(0deg) rotateZ(0deg) scale(${big / card})`,
        zIndex: 60,
        opacity: 1,
      };
    }
    if (pos <= LEFT) {
      const d = pos - 1; // 0 is the top of the pile, the next to fly
      return {
        transform: `translate3d(${left.x - d * card * 0.08}px, ${left.y + d * 3}px, 0) translate(-50%, -50%) rotateY(50deg) rotateZ(-5deg) translateZ(${-d * card * 0.13}px)`,
        zIndex: 40 - d,
        opacity: pos === LEFT ? 0 : 1,
      };
    }
    const d = n - 1 - pos; // 0 is the top of the pile, the one just shown
    return {
      transform: `translate3d(${right.x + d * card * 0.08}px, ${right.y - d * 3}px, 0) translate(-50%, -50%) rotateY(-50deg) rotateZ(5deg) translateZ(${-d * card * 0.13}px)`,
      zIndex: 40 - d,
      opacity: pos === LEFT + 1 ? 0 : 1,
    };
  }

  return (
    <section
      aria-labelledby="album-title"
      className="relative bg-e-cream pb-40 pt-16 sm:pb-48 sm:pt-20"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <h2
        id="album-title"
        className="relative z-[70] px-5 text-center font-e-display text-[clamp(2.5rem,5.5vw,4.6rem)] leading-[1.02] tracking-[-0.01em] text-e-ink"
      >
        <Emphasis text={album.title} emClassName="text-e-clay" />
      </h2>
      <p className="relative z-[70] mt-3 text-center font-e-hand text-[1.6rem] leading-none text-e-clay">Tap to turn the page.</p>

      <div
        ref={boxRef}
        className="relative mt-2 h-[clamp(460px,52vw,860px)] w-full cursor-pointer overflow-hidden [perspective:1600px]"
        onClick={() => setStep((s) => s + 1)}
      >
        {album.photos.map(({ photo }, i) => {
          const pos = (((i - step) % n) + n) % n;
          const p = place(pos);
          // The print that has just gone to the back of the left pile
          // jumps there out of sight, without flying across.
          const jump = pos === LEFT;
          return (
            <div
              key={photo}
              aria-hidden={pos !== 0}
              className="absolute left-0 top-0 aspect-[4/3] overflow-hidden rounded-[3px] bg-e-linen p-[3px] shadow-[0_1px_2px_rgb(60_40_20/0.25),0_14px_24px_-12px_rgb(60_40_20/0.45)] sm:p-[5px]"
              style={{
                width: card,
                transform: p.transform,
                zIndex: p.zIndex,
                opacity: p.opacity,
                transition: jump
                  ? "none"
                  : "transform 1.3s cubic-bezier(0.65, 0, 0.25, 1), opacity 0.6s ease",
                transformStyle: "preserve-3d",
              }}
            >
              <Photo id={photo} sizes={`${Math.round(big)}px`} className="h-full w-full object-cover" />
            </div>
          );
        })}
      </div>
    </section>
  );
}
