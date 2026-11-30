"use client";

import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { hero } from "./content";
import { useMediaQuery, useReducedMotion } from "./ui";

const n = hero.memories.length;

/** Where a card sits on the arc, k places away from the middle. */
function arc(k: number, wide: boolean, s = 1) {
  const gap = (wide ? 250 : 128) * s; // from the middle to the first card
  const step = (wide ? 158 : 96) * s; // between cards
  const drop = (wide ? 30 : 16) * s; // how far the arc falls at the edges
  const a = Math.abs(k);
  if (a === 0) return { x: 0, y: (wide ? 120 : 92) * s, rotate: 0, scale: 1 };
  const x = Math.sign(k) * (gap + (a - 1) * step);
  const y = (a - 1) ** 2 * drop + (a - 1) * drop * 0.6;
  return { x, y, rotate: k * 7, scale: 1 - (a - 1) * 0.07 };
}

/**
 * k for card i, when card `active` is in the middle: from -n/2 to n/2 - 1.
 * The years go round and round, so the wheel never comes to an end.
 */
function offset(i: number, active: number): number {
  const half = Math.floor(n / 2);
  return ((((i - active) % n) + n + half) % n) - half;
}

/** A soft curve through points, for the gold line the cards travel along. */
function through(points: { x: number; y: number }[]): string {
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 2] ?? points[i - 1];
    const p1 = points[i - 1];
    const p2 = points[i];
    const p3 = points[i + 1] ?? p2;
    d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * The family's timeline turning slowly on an arc of photographs. The one in
 * the middle opens up large, with its year. Tap or swipe to turn it.
 */
export function TimelineWheel({
  variant = "card",
  className = "",
}: {
  /**
   * "hero" is large, sits straight on the forest green of the landing page and
   * shows the words of the memory in the middle. "card" is a rounded card, on Home.
   */
  variant?: "card" | "hero";
  className?: string;
}) {
  const wide = useMediaQuery("(min-width: 768px)");
  const big = variant === "hero";
  const s = big ? (wide ? 1.2 : 1.1) : 1; // how large everything is
  const drop = (wide ? 140 : 110) * s; // from the top of the middle photo to the arc
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  // Where the wheel is heading. It only ever turns one step at a time, so the
  // photographs that go round always travel behind, out of sight.
  const [target, setTarget] = useState(0);
  const [held, setHeld] = useState(false);
  const swipe = useRef<number | null>(null);
  const visible = wide ? 3 : 2;
  const current = hero.memories[active];

  useEffect(() => {
    // On the way somewhere: one quick step at a time, the shortest way round.
    if (active !== target) {
      const ahead = (((target - active) % n) + n) % n;
      const step = ahead <= n / 2 ? 1 : -1;
      const timer = window.setTimeout(() => setActive((a) => (a + step + n) % n), 170);
      return () => window.clearTimeout(timer);
    }
    // Otherwise turn on its own, always forward; after today the first years come round again.
    if (reducedMotion || held) return;
    const timer = window.setTimeout(() => setTarget((t) => (t + 1) % n), hero.everyMs);
    return () => window.clearTimeout(timer);
  }, [active, target, reducedMotion, held]);

  const turn = (by: number) => setTarget((t) => (t + by + n) % n);

  const line = through(
    [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => {
      const p = arc(k, wide, s);
      return { x: p.x, y: p.y + (k === 0 ? 40 * s : 0) };
    }),
  );

  return (
    <section
      aria-label="The family timeline"
      className={`relative isolate flex flex-col overflow-hidden text-e-linen ${
        big ? "" : "h-[440px] rounded-[28px] bg-e-night sm:h-[500px]"
      } ${className}`}
    >
      {/* Lamp light in a green room, and a little film grain. */}
      <div aria-hidden className={`absolute inset-0 -z-10 ${big ? "hidden" : ""}`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgb(44_84_64/0.95),transparent_75%)]" />
        {/* a warm glow under the arc, like light on a table */}
        <div className="absolute inset-x-0 bottom-[18%] h-[40%] bg-[radial-gradient(ellipse_50%_50%_at_50%_60%,rgb(226_201_143/0.14),transparent_70%)]" />
        {/* soft points of light drifting, out of focus */}
        {[
          [8, 22, 180, 0.16, 0],
          [82, 18, 240, 0.12, -6],
          [70, 62, 140, 0.14, -3],
          [18, 70, 120, 0.12, -9],
          [46, 10, 90, 0.1, -12],
          [92, 78, 160, 0.1, -4],
          [30, 44, 70, 0.14, -7],
        ].map(([left, top, size, alpha, delay], i) => (
          <span
            key={i}
            className="e-drift absolute rounded-full blur-2xl"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              background: `rgb(226 201 143 / ${alpha})`,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgb(14_31_23/0.9))]" />
        <div className="e-grain pointer-events-none absolute -inset-[20%]" />
      </div>

      {/* ---------- The wheel ---------- */}
      <div
        className="relative flex-1 touch-pan-y select-none"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerDown={(e) => {
          swipe.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") turn(1);
          if (e.key === "ArrowLeft") turn(-1);
        }}
      >
        <div className="absolute left-1/2 top-[8%] h-0 w-0">
          {/* the year, very large and faint, behind everything */}
          <span
            key={`year-${active}`}
            aria-hidden
            className={`e-year-in e-year-outline pointer-events-none absolute left-0 top-0 -translate-x-1/2 font-e-display leading-none tracking-[-0.04em] ${
              big ? "[-webkit-text-stroke-color:rgb(226_201_143/0.32)]" : ""
            }`}
            style={{ fontSize: wide ? `min(${24 * s}vw, ${21 * s}rem)` : "40vw", top: wide ? -40 * s : 10 }}
          >
            {current.year}
          </span>

          {/* the gold line the years travel along */}
          <svg aria-hidden className="pointer-events-none absolute overflow-visible" width="1" height="1">
            <path d={line} transform={`translate(0 ${drop})`} fill="none" stroke="var(--e-gold)" strokeWidth="1.2" strokeDasharray="1 7" strokeLinecap="round" opacity="0.7" />
          </svg>

          {/* the moment in the middle, large */}
          <div
            className="absolute left-0 top-0 z-10 -translate-x-1/2"
            style={{ width: (wide ? 290 : 190) * s, top: wide ? -10 * s : 0 }}
          >
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[26px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.85)] ring-1 ring-e-gold-soft/40"
            >
              {hero.memories.map((m, i) => (
                <div
                  key={m.photo}
                  aria-hidden={i !== active}
                  className="absolute inset-0 transition-[opacity,transform,filter] duration-[1100ms] ease-out"
                  style={{
                    opacity: i === active ? 1 : 0,
                    transform: i === active ? "scale(1)" : "scale(1.08)",
                    filter: i === active ? "none" : "sepia(0.8) blur(6px)",
                  }}
                >
                  <Photo id={m.photo} sizes="390px" eager={i === 0} className="h-full w-full object-cover" />
                </div>
              ))}
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,transparent,rgb(14_31_23/0.8))]" />
              <div key={active} className="e-rise absolute inset-x-0 bottom-4 text-center">
                <p className="font-e-display text-[2.6rem] leading-none text-e-linen sm:text-[3.2rem]">{current.year}</p>
                <p className="mt-1 font-e-hand text-[1.35rem] leading-none text-e-gold-soft sm:text-[1.6rem]">{current.caption}</p>
              </div>
            </div>
          </div>

          {/* the other years, floating on the arc */}
          {hero.memories.map((m, i) => {
            const k = offset(i, active);
            if (k === 0) return null;
            const p = arc(k, wide, s);
            const shown = Math.abs(k) <= visible;
            const size = (wide ? 128 : 76) * s;
            return (
              <button
                key={m.photo}
                type="button"
                tabIndex={shown ? 0 : -1}
                aria-hidden={!shown}
                onClick={() => setTarget(i)}
                aria-label={`${m.year}: ${m.caption}`}
                className="e-arc-card absolute left-0 top-0 block"
                style={{
                  width: size,
                  height: size,
                  opacity: shown ? 1 : 0,
                  pointerEvents: shown ? "auto" : "none",
                  transform: `translate(-50%, -50%) translate(${p.x}px, ${p.y + drop}px) rotate(${p.rotate}deg) scale(${p.scale})`,
                }}
              >
                <span className="e-float block h-full w-full" style={{ animationDelay: `${-i * 0.7}s` }}>
                  <span
                    className="block h-full w-full rounded-[22px] bg-e-linen p-[6px] shadow-[0_18px_36px_-16px_rgb(0_0_0/0.75)] transition-transform duration-300 hover:scale-[1.06] sm:rounded-[26px] sm:p-2"
                  >
                    <span className="block h-full w-full overflow-hidden rounded-[17px] sm:rounded-[20px]">
                      <Photo id={m.photo} sizes="170px" className="h-full w-full object-cover sepia-[0.25]" />
                    </span>
                  </span>
                  <span
                    className="mt-1.5 block text-center font-e-hand text-[1.05rem] leading-none text-e-linen/70 sm:text-[1.3rem]"
                  >
                    {m.year}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {big ? (
        <figure key={`quote-${active}`} className="e-rise relative z-20 mx-auto max-w-3xl px-6 pb-2 text-center" aria-live="polite">
          <blockquote className="font-e-display text-[clamp(1.4rem,2.6vw,2.2rem)] italic leading-[1.3] text-e-linen">
            <span aria-hidden className="mr-1 font-e-display text-[1.6em] leading-none text-e-gold-soft">&ldquo;</span>
            {current.quote}
            <span aria-hidden className="ml-0.5 font-e-display text-[1.6em] leading-none text-e-gold-soft">&rdquo;</span>
          </blockquote>
          <figcaption className="mt-3 font-e-hand text-[1.5rem] leading-none text-e-gold-soft sm:text-[1.7rem]">
            {current.by}, {current.year}
          </figcaption>
        </figure>
      ) : null}
    </section>
  );
}
