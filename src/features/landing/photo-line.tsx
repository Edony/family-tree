"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

interface LinePhoto {
  title: string;
  year: string;
  src: string;
  old?: boolean;
  tilt: string;
  /** What is written on the back */
  hand: "h1" | "h2";
  ink: "pen" | "pencil";
  slope: string;
  date: string;
  note: string;
}

const photos: LinePhoto[] = [
  { title: "Arthur & Peggy", year: "1946", src: "v-wedding-dance", old: true, tilt: "-4deg", hand: "h1", ink: "pen", slope: "-2deg", date: "June ’46", note: "Mum & Dad on the stairs at St Stephen’s. Mum made the dress herself — still got a scrap of it in the button tin. – T." },
  { title: "The new sofa", year: "1956", src: "v-two-boys", old: true, tilt: "3deg", hand: "h2", ink: "pencil", slope: "-1deg", date: "’56", note: "Frank, Tom & me on the NEW settee. First and last time we were allowed on it!! R." },
  { title: "The orange chair", year: "1985", src: "v-woman-children", old: true, tilt: "-2deg", hand: "h1", ink: "pen", slope: "-3deg", date: "Aug 85", note: "Danny (6) Hannah (1). Wettest August ever. That chair went to the tip in ’92 & Dan still sulks about it. E" },
  { title: "Ada’s garden", year: "1988", src: "v-couple", old: true, tilt: "4deg", hand: "h2", ink: "pen", slope: "-1.5deg", date: "Jul ’88", note: "Mum’s roses — Albertine, off a cutting from Mrs Pym’s fence. Gloucester." },
  { title: "Meeting Clara", year: "2011", src: "porch-family", tilt: "-3deg", hand: "h1", ink: "pencil", slope: "-2.5deg", date: "May 11", note: "Clara’s 1st Sunday lunch. Seconds of everything. We knew! — Dad" },
  { title: "Three courgettes", year: "2021", src: "boy-garden", tilt: "2deg", hand: "h1", ink: "pen", slope: "-1deg", date: "spring 21", note: "Ollie + his courgettes. All 3 of them. He named them Bob, Bob and Gerald." },
  { title: "Wellfleet", year: "2024", src: "father-son-beach", tilt: "-2.5deg", hand: "h2", ink: "pencil", slope: "-2deg", date: "Aug 24", note: "Wellfleet. O. went in up to his knees & announced it was ‘too sea’. D." },
  { title: "Sunday lunch", year: "2026", src: "dinner", tilt: "3.5deg", hand: "h1", ink: "pen", slope: "-2.5deg", date: "Nov ’26", note: "12 of us + the dog. Minh’s pie (bit burnt, still gone in 5 min). H x" },
];

/** Photographs pegged to a line. Press one to turn it over; drag to see more on a small screen. */
export function PhotoLine() {
  const rope = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const [size, setSize] = useState<{ width: number; photo: number }>();
  const [turned, setTurned] = useState<number>();

  useEffect(() => {
    const node = rope.current;
    const photo = node?.querySelector<HTMLElement>(".pol");
    if (!node || !photo) return;
    const resized = new ResizeObserver(() => {
      if (node.clientWidth) setSize({ width: node.clientWidth, photo: photo.offsetWidth });
    });
    resized.observe(node);
    return () => resized.disconnect();
  }, []);

  const width = size?.width ?? 1240;
  const sag = Math.min(70, width * 0.05);
  const top = 34;
  const curve = `M-20 ${top - 2} Q${width / 2} ${top + 2 * sag} ${width + 20} ${top - 2}`;

  function place(i: number): CSSProperties {
    if (!size) return { left: `${4 + i * 12}%`, visibility: "hidden" };
    const margin = Math.max(48, Math.min(72, width * 0.045));
    const gap = (width - 2 * margin - photos.length * size.photo) / (photos.length - 1);
    const left = margin + i * (size.photo + gap);
    const t = (left + size.photo / 2) / width;
    return { left, top: top + 4 * sag * t * (1 - t) - 14 };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const canDrag = event.pointerType === "mouse" && node.scrollWidth > node.clientWidth;
    drag.current = { down: canDrag, moved: false, x: event.clientX, left: node.scrollLeft };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state.down) return;
    if (Math.abs(event.clientX - state.x) > 6) state.moved = true;
    if (state.moved) event.currentTarget.scrollLeft = state.left - (event.clientX - state.x);
  }

  function onPointerEnd() {
    drag.current.down = false;
  }

  return (
    <div
      className="rope-scroller"
      tabIndex={0}
      role="group"
      aria-label="Family photographs, scroll sideways"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerLeave={onPointerEnd}
    >
      <div ref={rope} className="rope">
        <svg className="twine" viewBox={`0 0 ${width} 120`} fill="none" strokeLinecap="round" aria-hidden="true">
          <path d={curve} stroke="#B08A62" strokeWidth="3.2" />
          <path d={curve} stroke="#6B4A33" strokeWidth="3.2" strokeDasharray="2 3.2" opacity=".55" />
          <path d={curve} stroke="#F4EFE4" strokeWidth=".8" strokeDasharray="1 4.2" opacity=".5" transform="translate(0 -.8)" />
        </svg>
        {photos.map((photo, i) => {
          const isTurned = turned === i;
          return (
            <figure
              key={photo.title}
              className={cn("pol", isTurned && "flipped", turned === i + 1 && "nudge-l", turned === i - 1 && "nudge-r")}
              style={{ ...place(i), "--r": photo.tilt } as CSSProperties}
            >
              <Peg />
              <button
                type="button"
                className="card"
                aria-pressed={isTurned}
                aria-label={`${photo.title}, ${photo.year}. Turn over to read the back`}
                onClick={() => {
                  if (!drag.current.moved) setTurned(isTurned ? undefined : i);
                }}
              >
                <span className="inner">
                  <span className="face front block">
                    <span className="ph block">
                      <Image
                        className={photo.old ? "old" : undefined}
                        src={`/photos/${photo.src}.jpg`}
                        alt=""
                        width={376}
                        height={376}
                        draggable={false}
                      />
                    </span>
                    <span className="cap">
                      <b>{photo.title}</b>
                      <span>{photo.year}</span>
                    </span>
                  </span>
                  <span className={cn("face back", photo.hand, photo.ink)} style={{ "--nr": photo.slope } as CSSProperties}>
                    <span className="bd">{photo.date}</span>
                    <span className="bn">{photo.note}</span>
                  </span>
                </span>
              </button>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

function Peg() {
  return (
    <svg className="peg" viewBox="0 0 18 52" aria-hidden="true">
      <rect x="1.5" y="1" width="7" height="50" rx="1.6" fill="#B08A62" />
      <rect x="9.5" y="1" width="7" height="50" rx="1.6" fill="#B08A62" />
      <rect x="9.5" y="1" width="7" height="50" rx="1.6" fill="#6B4A33" opacity=".18" />
      <path d="M3 6v40M5.5 4v44M12 6v40M14.5 4v44" stroke="#6B4A33" strokeOpacity=".22" strokeWidth=".7" />
      <rect x="1" y="20" width="16" height="6" rx="1" fill="#6B4A33" opacity=".85" />
      <path d="M2 23h14" stroke="#DCE0D2" strokeOpacity=".6" strokeWidth=".8" />
    </svg>
  );
}
