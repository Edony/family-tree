"use client";

import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { memories } from "@/data/family";
import type { PhotoKey } from "@/data/photos";
import { formatDate, getPerson } from "@/lib/memories";
import type { Stop } from "./content";
import { Emphasis } from "./ui";

/* ------------------------------------------------------------------ */
/* Data: turn each stop into what the page shows                       */
/* ------------------------------------------------------------------ */

interface Present {
  id: string;
  name: string;
  photo: PhotoKey;
  age: string;
}

interface View {
  key: string;
  kind: Stop["kind"];
  chapter: string;
  year: number;
  title: string;
  date: string;
  place: string;
  text: string;
  by?: string;
  photo: PhotoKey;
  present: Present[];
  note?: string;
}

function presentAt(ids: string[], year: number): Present[] {
  return ids
    .map(getPerson)
    .filter((p) => p.born <= year && (!p.died || p.died >= year))
    .map((p) => {
      const age = year - p.born;
      return { id: p.id, name: p.firstName, photo: p.photo, age: age === 0 ? "newborn" : String(age) };
    });
}

function toView(stop: Stop): View {
  if (stop.kind === "remembrance") {
    const person = getPerson(stop.personId);
    return {
      key: `remember-${person.id}`,
      kind: stop.kind,
      chapter: stop.chapter,
      year: stop.year,
      title: stop.title,
      date: `${person.born} – ${person.died}`,
      place: person.role,
      text: stop.text,
      photo: person.photo,
      present: [],
    };
  }
  const memory = memories.find((m) => m.id === stop.memoryId);
  if (!memory) throw new Error(`Unknown memory: ${stop.memoryId}`);
  const author = getPerson(memory.authorId);
  if (stop.kind === "sealed") {
    return {
      key: memory.id,
      kind: stop.kind,
      chapter: stop.chapter,
      year: stop.year,
      title: memory.title,
      date: "Sealed in 2024",
      place: memory.place,
      text: "A letter from Priya and Tom, written on his sixth birthday. Nobody can read it yet, not even them.",
      note: memory.revealNote,
      photo: memory.cover,
      present: [],
    };
  }
  const year = Number(memory.date.slice(0, 4));
  return {
    key: memory.id,
    kind: stop.kind,
    chapter: stop.chapter,
    year,
    title: memory.title,
    date: formatDate(memory.date),
    place: memory.place,
    text: memory.excerpt,
    by: author.firstName,
    photo: stop.photo ?? memory.cover,
    present: presentAt(memory.peopleIds, year),
  };
}


/* ------------------------------------------------------------------ */
/* Geometry: one smooth thread through every knot                       */
/* ------------------------------------------------------------------ */

interface Point {
  x: number;
  y: number;
}

/** A soft S-curve between points: the thread leaves and enters every knot vertically. */
function curve(points: Point[]): string {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dy = (b.y - a.y) * 0.55;
    d += ` C ${a.x} ${a.y + dy} ${b.x} ${b.y - dy} ${b.x} ${b.y}`;
  }
  return d;
}

/** Samples a path so the scroll position can be turned into a length along it. */
function sample(path: SVGPathElement): { total: number; ys: number[]; step: number } {
  const total = path.getTotalLength();
  const step = 6;
  const ys: number[] = [];
  for (let l = 0; l <= total; l += step) ys.push(path.getPointAtLength(l).y);
  return { total, ys, step };
}

function lengthAtY(s: { total: number; ys: number[]; step: number }, y: number): number {
  if (y <= s.ys[0]) return 0;
  let lo = 0;
  let hi = s.ys.length - 1;
  if (y >= s.ys[hi]) return s.total;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (s.ys[mid] < y) lo = mid;
    else hi = mid;
  }
  return Math.min(s.total, lo * s.step);
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function PhotoSide({ view }: { view: View }) {
  if (view.kind === "sealed") {
    return (
      <div className="e-reveal relative mx-auto aspect-[4/3] w-full max-w-[440px]">
        {/* An envelope with a gold wax seal */}
        <div className="absolute inset-0 rounded-[14px] bg-[linear-gradient(160deg,#f6eedd,#e6d7bb)] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)]" />
        <div className="absolute inset-0 overflow-hidden rounded-[14px]">
          <div className="absolute inset-x-0 top-0 h-[58%] origin-top bg-[linear-gradient(180deg,#efe3c9,#e2d1b0)] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <div className="absolute inset-0 [background:linear-gradient(to_top_right,transparent_49.6%,rgb(120_90_50/0.18)_50%,transparent_50.4%),linear-gradient(to_top_left,transparent_49.6%,rgb(120_90_50/0.18)_50%,transparent_50.4%)]" />
        </div>
        <div className="absolute left-1/2 top-[58%] flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#e9cf8f,#b8913f_55%,#8a6a28)] shadow-[0_6px_16px_rgb(0_0_0/0.35),inset_0_-3px_6px_rgb(0_0_0/0.25)]">
          <Lock aria-hidden className="h-7 w-7 text-[#5a4416]" strokeWidth={1.75} />
        </div>
        <p className="absolute inset-x-0 bottom-6 text-center font-e-hand text-[1.6rem] leading-none text-e-bark">
          For Leo. Not before 2036.
        </p>
      </div>
    );
  }

  if (view.kind === "remembrance") {
    return (
      <div className="e-reveal relative mx-auto w-full max-w-[340px]">
        <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgb(226_201_143/0.22),transparent_65%)]" />
        <div className="relative aspect-[4/5] overflow-hidden rounded-[999px] ring-1 ring-e-gold/40 grayscale">
          <Photo id={view.photo} sizes="340px" className="e-develop h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgb(14_31_23/0.55))]" />
        </div>
      </div>
    );
  }

  return (
    <figure className="e-reveal relative mx-auto w-full max-w-[520px]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] ring-1 ring-e-gold/25 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
        <Photo id={view.photo} sizes="(min-width: 768px) 520px, 90vw" className="e-develop h-full w-full object-cover" />
      </div>
    </figure>
  );
}

function TextSide({ view }: { view: View }) {
  return (
    <div className="e-reveal max-w-[440px]" style={{ transitionDelay: "150ms" }}>
      <p className="font-e-display text-[4rem] italic leading-none text-e-gold-soft sm:text-[5.2rem]">{view.year}</p>
      <h3 className="mt-3 font-e-display text-[1.7rem] leading-[1.2] text-e-linen sm:text-[2rem]">{view.title}</h3>
      <p className="mt-2 font-e-hand text-[1.35rem] leading-none text-e-linen/55">
        {view.kind === "remembrance" ? view.date : view.place}
      </p>

      {view.kind === "memory" ? null : <p className="mt-5 text-[18px] leading-relaxed text-e-linen/80">{view.text}</p>}

      {view.present.length > 0 ? (
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3" aria-label="Who was there">
          {view.present.map((p) => (
            <li key={p.id} className="flex items-center gap-2.5 text-[16px] text-e-linen/85">
              <span className="block h-10 w-10 overflow-hidden rounded-full ring-2 ring-e-gold-soft/40">
                <Photo id={p.photo} sizes="40px" className="h-full w-full object-cover" />
              </span>
              <span className="leading-tight">
                {p.name}
                <span className="block font-e-hand text-[1.2rem] leading-none text-e-gold-soft">{p.age === "newborn" ? "newborn" : `age ${p.age}`}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The section                                                         */
/* ------------------------------------------------------------------ */

/**
 * The family's life as one gold thread. It draws itself as you scroll, ties
 * a knot at every memory, develops each photograph when it arrives, and turns
 * into a dotted line where the future starts.
 */
export function LifeThread({
  stops,
  intro,
  more,
}: {
  stops: Stop[];
  intro: { title: string; text?: string };
  /** A link under the last stop, e.g. to the whole timeline. */
  more?: { href: string; label: string };
}) {
  const [views] = useState(() => stops.map(toView));
  const trackRef = useRef<HTMLDivElement>(null);
  const knotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pastRef = useRef<SVGPathElement>(null);
  const futureRef = useRef<SVGPathElement>(null);
  const futureMaskRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);

  const [geom, setGeom] = useState<{ w: number; h: number; past: string; future: string; knots: Point[] }>({
    w: 0,
    h: 0,
    past: "",
    future: "",
    knots: [],
  });
  const [reached, setReached] = useState(-1);
  const [seen, setSeen] = useState(-1);

  // Measure the knots and draw the thread through them.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const box = track.getBoundingClientRect();
      const knots = knotRefs.current.map((el) => {
        const r = el!.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      const firstFuture = views.findIndex((v) => v.kind === "sealed");
      const split = firstFuture === -1 ? knots.length - 1 : firstFuture - 1;
      const start = { x: knots[0].x, y: 0 };
      // The loose end drifts to the centre, where the closing section picks it up.
      const end = { x: box.width / 2, y: box.height };
      setGeom({
        w: box.width,
        h: box.height,
        past: curve([start, ...knots.slice(0, split + 1)]),
        future: curve([...knots.slice(split), end]),
        knots,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [views]);

  // Scroll draws the thread.
  useEffect(() => {
    const track = trackRef.current;
    const past = pastRef.current;
    const future = futureRef.current;
    const mask = futureMaskRef.current;
    if (!track || !past || !future || !mask || !geom.past) return;
    const a = sample(past);
    const b = sample(future);
    past.style.strokeDasharray = `${a.total}`;
    mask.style.strokeDasharray = `${b.total}`;
    let frame = 0;
    let last = -2;
    let lastSeen = -2;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const y = window.innerHeight * 0.58 - rect.top;
      const la = lengthAtY(a, y);
      const lb = lengthAtY(b, y);
      past.style.strokeDashoffset = `${a.total - la}`;
      mask.style.strokeDashoffset = `${b.total - lb}`;
      const onFuture = la >= a.total && lb > 0;
      const point = onFuture ? future.getPointAtLength(lb) : past.getPointAtLength(la);
      if (headRef.current) {
        headRef.current.style.transform = `translate(${point.x}px, ${point.y}px)`;
        headRef.current.style.opacity = la > 2 && lb < b.total - 2 ? "1" : "0";
      }
      // The words arrive as a stop comes into view; the knot and the
      // photograph wait for the thread itself.
      let r = -1;
      let v = -1;
      geom.knots.forEach((k, i) => {
        if (k.y <= y + 4) r = i;
        if (k.y <= y + window.innerHeight * 0.32) v = i;
      });
      if (r !== last) {
        last = r;
        setReached(r);
      }
      if (v !== lastSeen) {
        lastSeen = v;
        setSeen(v);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [geom]);

  const year = views[Math.max(0, reached)].year;

  return (
    <section
      aria-labelledby="thread-title"
      className="relative isolate bg-[linear-gradient(180deg,var(--e-forest)_0%,var(--e-night)_22%,#0b1912_100%)] text-e-linen"
    >
      {/* Intro */}
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-64 sm:px-10 sm:pt-72">
        <h2
          id="thread-title"
          className="max-w-[17ch] font-e-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[1.02] tracking-[-0.01em]"
        >
          <Emphasis text={intro.title} emClassName="text-e-gold-soft" />
        </h2>
        {intro.text ? <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-e-linen/70 sm:text-[20px]">{intro.text}</p> : null}
      </div>

      <div ref={trackRef} className="relative mx-auto max-w-6xl px-5 pb-10 sm:px-10">
        {/* The year, very large and very faint, behind everything */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,#000_0%,#000_calc(100%-460px),transparent_calc(100%-140px))]"
        >
          <div className="sticky top-[calc(var(--proto-bar)+14vh)] flex justify-end pr-2 md:justify-center md:pr-0">
            <span
              key={year}
              className="e-year-in e-year-outline block font-e-display text-[clamp(6.5rem,24vw,21rem)] leading-none tracking-[-0.03em]"
            >
              {year}
            </span>
          </div>
        </div>

        {/* The thread */}
        <svg aria-hidden className="pointer-events-none absolute left-0 top-0 overflow-visible" width={geom.w} height={geom.h}>
          <defs>
            <mask id="e-future-mask" maskUnits="userSpaceOnUse" x={-50} y={-50} width={geom.w + 100} height={geom.h + 100}>
              <path ref={futureMaskRef} d={geom.future} fill="none" stroke="#fff" strokeWidth={8} />
            </mask>
          </defs>
          {/* the path it will take, very faint */}
          <path d={geom.past} fill="none" stroke="rgb(226 201 143 / 0.12)" strokeWidth={1.5} />
          <path d={geom.future} fill="none" stroke="rgb(226 201 143 / 0.1)" strokeWidth={1.5} strokeDasharray="2 8" />
          {/* the thread itself */}
          <path ref={pastRef} d={geom.past} fill="none" stroke="var(--e-gold)" strokeWidth={2} strokeLinecap="round" className="e-glow" />
          <path
            ref={futureRef}
            d={geom.future}
            fill="none"
            stroke="var(--e-gold-soft)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="2 9"
            mask="url(#e-future-mask)"
          />
          {/* the needle at the end of the thread */}
          <g ref={headRef} style={{ opacity: 0 }}>
            <circle r={10} fill="rgb(226 201 143 / 0.18)" />
            <circle r={4} fill="var(--e-gold-soft)" className="e-glow" />
          </g>
        </svg>

        <ol className="relative">
          {views.map((view, i) => {
            const flip = i % 2 === 1;
            return (
              <li
                key={view.key}
                data-reached={i <= reached ? "true" : "false"}
                data-seen={i <= seen ? "true" : "false"}
                className="relative grid grid-cols-[36px_1fr] gap-x-5 py-14 md:grid-cols-[1fr_170px_1fr] md:gap-x-4 md:py-20"
              >
                {/* Knot on the thread */}
                <div className="relative md:col-start-2 md:row-start-1">
                  <span
                    ref={(el) => {
                      knotRefs.current[i] = el;
                    }}
                    className={`e-knot absolute top-[5.2rem] block h-3.5 w-3.5 -translate-x-1/2 rounded-full ${
                      flip ? "left-[24px] md:left-[80%]" : "left-[10px] md:left-[20%]"
                    }`}
                  />
                </div>

                <div
                  className={`col-start-2 row-start-1 md:row-start-1 ${
                    flip ? "md:col-start-3" : "md:col-start-1 md:justify-self-end"
                  } md:self-start`}
                >
                  <TextSide view={view} />
                  <div className="mt-8 md:hidden">
                    <PhotoSide view={view} />
                  </div>
                </div>

                <div
                  className={`hidden md:row-start-1 md:block md:self-start md:pt-6 ${
                    flip ? "md:col-start-1 md:justify-self-end" : "md:col-start-3"
                  } w-full`}
                >
                  <PhotoSide view={view} />
                </div>
              </li>
            );
          })}
        </ol>

        {more ? (
          <div className="relative z-10 flex justify-center pb-6 pt-4">
            <Link
              href={more.href}
              className="group inline-flex min-h-[52px] items-center gap-2 rounded-full border border-e-gold-soft/50 bg-e-night px-6 text-[17px] font-semibold text-e-gold-soft transition-colors hover:bg-e-gold-soft hover:text-e-night"
            >
              {more.label}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        ) : null}
      </div>

      {/* the dark fades slowly into the cream of the recipe below */}
      <div aria-hidden className="h-[380px] bg-[linear-gradient(180deg,#0b1912_0%,#0e1d15_12%,#152619_22%,#20321f_31%,#334533_40%,#4d5f4c_49%,#6d7d6a_58%,#909c8b_67%,#b1b7a6_76%,#cdcebd_84%,#e0ddcd_90%,#ece6d8_94%,var(--e-cream)_98%)]" />
    </section>
  );
}
