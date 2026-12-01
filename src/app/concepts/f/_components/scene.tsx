"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Photo } from "@/components/Photo";
import type { Placed, Room } from "./content";

const r2 = (v: number) => Math.round(v * 100) / 100;

export type Story = { title: string; text: string };

/** The size of an element, kept up to date. Starts from a guess so server and browser agree. */
export function useSize(
  ref: React.RefObject<HTMLElement | null>,
  guess: { w: number; h: number },
) {
  const [size, setSize] = useState(guess);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0)
        setSize({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/**
 * Where a room photograph goes so that its important part (the crop) fills
 * the space, like `object-fit: cover` aimed at that part. Everything placed
 * on the photograph moves and scales with it.
 */
function cover(room: Room, cw: number, ch: number, phone: boolean) {
  const crop = phone ? room.cropPhone : room.crop;
  const s = Math.max(
    cw / ((room.width * crop.w) / 100),
    ch / ((room.height * crop.h) / 100),
  );
  const w = room.width * s;
  const h = room.height * s;
  let left = cw / 2 - ((crop.x + crop.w / 2) / 100) * w;
  let top = ch / 2 - ((crop.y + crop.h / 2) / 100) * h;
  left = Math.min(0, Math.max(cw - w, left));
  top = Math.min(0, Math.max(ch - h, top));
  return { left: r2(left), top: r2(top), width: r2(w), height: r2(h) };
}

function PlacedPhoto({
  p,
  onOpen,
  shown,
}: {
  p: Placed;
  onOpen: (s: Story) => void;
  shown: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen({ title: p.title, text: p.text })}
      tabIndex={shown ? 0 : -1}
      aria-label={`${p.title}. Read the story`}
      className={`f-${p.finish ?? "print"} absolute block overflow-hidden ${p.shape === "oval" ? "rounded-[50%]" : ""}`}
      style={{
        left: `${p.left}%`,
        top: `${p.top}%`,
        width: `${p.w}%`,
        height: `${p.h}%`,
      }}
    >
      <Photo id={p.photo} sizes="30vw" className="h-full w-full object-cover" />
    </button>
  );
}

/** One real room photograph, with the family's pictures in its frames and the small lights on its objects. */
export function Scene({
  room,
  size,
  shown = true,
  priority = false,
  onStory,
  children,
}: {
  room: Room;
  size: { w: number; h: number };
  shown?: boolean;
  priority?: boolean;
  onStory: (s: Story) => void;
  /** Anything else to place on the photo, in % of it. `--u` is 1% of the photo's width. */
  children?: React.ReactNode;
}) {
  const place = cover(room, size.w, size.h, size.w < 640);
  return (
    <div
      aria-hidden={!shown}
      className="absolute inset-0 overflow-clip transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "scale(1)" : "scale(1.06)",
        pointerEvents: shown ? "auto" : "none",
      }}
    >
      <div
        className="absolute"
        style={
          {
            ...place,
            "--u": `${r2(place.width / 100)}px`,
          } as React.CSSProperties
        }
      >
        <Image
          src={room.src}
          alt=""
          width={room.width}
          height={room.height}
          sizes="100vw"
          priority={priority}
          className="absolute inset-0 h-full w-full"
        />
        {room.placed?.map((p) => (
          <PlacedPhoto
            key={`${p.photo}-${p.left}`}
            p={p}
            onOpen={onStory}
            shown={shown}
          />
        ))}
        {room.wires ? (
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {room.wires.map(([x, y1, y2]) => (
              <line
                key={x}
                x1={x}
                y1={y1}
                x2={x}
                y2={y2}
                stroke="rgb(25 16 10 / 0.85)"
                strokeWidth="1.6"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        ) : null}
        {room.spots?.map((s) => (
          <button
            key={s.title}
            type="button"
            tabIndex={shown ? 0 : -1}
            onClick={() => onStory({ title: s.title, text: s.text })}
            aria-label={s.title}
            title={s.title}
            className="f-spot"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
          />
        ))}
        {children}
      </div>
    </div>
  );
}

/** A story, written on a card of old paper. */
export function StoryCard({
  story,
  onClose,
  className = "",
}: {
  story: Story;
  onClose: () => void;
  className?: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div key={story.title} className={`f-rise absolute z-30 ${className}`}>
      <div className="f-paper-card relative rounded-[2px] px-6 pb-6 pt-5 text-f-ink">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-f-ink-soft hover:bg-black/5"
        >
          <X aria-hidden className="h-4 w-4" />
        </button>
        <p className="pr-8 font-f-title text-[1.6rem] leading-tight">
          {story.title}
        </p>
        <p className="mt-2 font-f-hand text-[1.3rem] leading-[1.5]">
          {story.text}
        </p>
      </div>
    </div>
  );
}
