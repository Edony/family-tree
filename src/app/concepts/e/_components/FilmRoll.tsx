"use client";

import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import { filmRoll } from "./content";
import { Emphasis, useReducedMotion } from "./ui";

/** "1975-07-19" -> "'75 7 19", the way old cameras printed the date on the picture. */
function dateStamp(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `'${y.slice(2)} ${Number(m)} ${Number(d)}`;
}

/** The film itself: dark base, sprocket holes top and bottom, numbers on the edge. */
function Strip({
  current,
  onPick,
  copy,
}: {
  current: number;
  onPick: (i: number) => void;
  /** The repeated copy, only there so the strip can loop. */
  copy?: boolean;
}) {
  return (
    <div className="flex shrink-0" aria-hidden={copy ? true : undefined}>
      {filmRoll.frames.map((frame, i) => (
        <div key={frame.photo} className="flex shrink-0 flex-col">
          <span className="e-film-edge block h-[30px]">
            <span className="e-film-print left-3 top-[1px]">SAFETY FILM 400</span>
            <span className="e-film-print right-4 top-[1px]">{i * 2 + 12}</span>
          </span>
          <button
            type="button"
            tabIndex={copy ? -1 : 0}
            onClick={() => onPick(i)}
            aria-label={`Show the photograph from ${frame.date.slice(0, 4)}`}
            aria-pressed={!copy && i === current}
            className={`group relative mx-[7px] block h-[96px] w-[140px] overflow-hidden rounded-[3px] sm:h-[118px] sm:w-[172px] ${
              i === current ? "ring-2 ring-[#ff9a3d]/80" : ""
            }`}
          >
            <Photo
              id={frame.photo}
              sizes="172px"
              className="h-full w-full object-cover sepia-[0.55] saturate-[0.8] contrast-[1.1] brightness-[0.92] transition-[filter] duration-500 group-hover:sepia-0 group-hover:saturate-100"
            />
            <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.45))]" />
          </button>
          <span className="e-film-edge block h-[30px]">
            <span className="e-film-print bottom-[1px] left-5">&#9656; {i * 2 + 12}A</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * An old roll of film on a light table, winding slowly past. It ends at a
 * photograph seen through an old camera: viewfinder marks, a light leak,
 * and the orange date printed in the corner.
 */
export function FilmRoll() {
  const reducedMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [shot, setShot] = useState(0);
  const [held, setHeld] = useState(false);
  const frame = filmRoll.frames[current];
  // When a home video has been added, the camera plays it instead of the photographs.
  const [film, setFilm] = useState(false);

  // Take the next picture every few seconds, unless someone is looking closely.
  useEffect(() => {
    if (reducedMotion || held) return;
    const timer = window.setTimeout(() => {
      setCurrent((c) => (c + 1) % filmRoll.frames.length);
      setShot((s) => s + 1);
    }, filmRoll.everyMs);
    return () => window.clearTimeout(timer);
  }, [current, reducedMotion, held]);

  function pick(i: number) {
    setCurrent(i);
    setShot((s) => s + 1);
  }

  return (
    <section
      aria-labelledby="film-title"
      className="relative z-20 -mb-44 -mt-28 overflow-x-clip text-e-linen sm:-mb-52 sm:-mt-32"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <h2
        id="film-title"
        className="relative mx-auto max-w-6xl -rotate-[3deg] px-6 font-e-hand text-[2.3rem] leading-none text-e-clay sm:px-12 sm:text-[2.8rem]"
      >
        <Emphasis text={filmRoll.title} emClassName="not-italic text-e-gold-deep" />
      </h2>

      <div className="relative mt-5 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-0">
        {/* ---------- The strip, winding past ---------- */}
        <div className="relative min-w-0 -rotate-[2.5deg] lg:-mr-12">
          <div className={`e-film overflow-hidden ${reducedMotion ? "overflow-x-auto" : ""}`}>
            <div className={`flex w-max ${reducedMotion ? "" : "e-film-run"}`}>
              <Strip current={current} onPick={pick} />
              <Strip current={current} onPick={pick} copy />
            </div>
          </div>
        </div>

        {/* ---------- The camera at the end of the roll ---------- */}
        <div className="relative z-10 mx-auto w-full max-w-[520px] rotate-[1.5deg] px-5 lg:px-0 lg:pr-10">
          <div className="rounded-[22px] bg-[linear-gradient(160deg,#2a2622,#0e0c0a)] p-3 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.08)] sm:p-4">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[14px] bg-black">
              {film ? null : (
                <div key={frame.photo} className="e-develop-in absolute inset-0">
                  <Photo
                    id={frame.photo}
                    sizes="(min-width: 1024px) 540px, 92vw"
                    className="h-full w-full object-cover sepia-[0.3] saturate-[0.9] contrast-[1.05]"
                  />
                </div>
              )}
              <video
                className={`absolute inset-0 h-full w-full object-cover sepia-[0.25] saturate-[0.9] transition-opacity duration-1000 ${film ? "opacity-100" : "opacity-0"}`}
                src={filmRoll.video}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                onCanPlay={() => setFilm(true)}
                aria-label="A home video of the family laughing and playing"
              />
              {/* light leak, vignette, grain */}
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(255_120_40/0.35),transparent_28%),radial-gradient(ellipse_at_center,transparent_50%,rgb(0_0_0/0.55))] mix-blend-screen" />
              <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.5))]" />
              <span aria-hidden className="e-grain pointer-events-none absolute -inset-[20%] opacity-50" />

              {/* viewfinder marks */}
              <span aria-hidden className="absolute inset-[7%] block">
                <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-white/70" />
                <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-white/70" />
                <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/70" />
                <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-white/70" />
                <span className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-white/45" />
                </span>
              </span>

              {/* the date, burnt into the corner in orange */}
              <span className="e-datestamp absolute bottom-[6%] right-[6%] font-mono text-[clamp(0.95rem,2.4vw,1.35rem)] font-bold tracking-[0.12em]">
                {film ? filmRoll.videoDate : dateStamp(frame.date)}
              </span>

              {/* the shutter, closing and opening */}
              {film ? (
                <span aria-hidden className="absolute left-[6%] top-[6%] font-mono text-[clamp(0.8rem,2vw,1.05rem)] font-bold tracking-[0.15em] text-white/85 [text-shadow:0_0_6px_rgb(0_0_0/0.6)]">
                  PLAY &#9654;
                </span>
              ) : (
                <span key={shot} aria-hidden className={`absolute inset-0 bg-black ${shot > 0 ? "e-shutter" : "opacity-0"}`} />
              )}
            </div>

            {/* the readout under the viewfinder */}
            <div aria-hidden className="mt-3 flex items-center justify-between px-2 font-mono text-[12px] tracking-[0.18em] text-[#c9e07a]/80 sm:text-[13px]">
              <span>&#9656; 1/125</span>
              <span>F 2.8</span>
              <span>ISO 400</span>
              <span>{String(filmRoll.frames.length - current).padStart(2, "0")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
