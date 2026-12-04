"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export interface Decade {
  label: string;
  caption: string;
}

const CAPTION_MS = 600;
const RING_MS = 1700;

/** A slice of the trunk: the rings form one by one, the first time they are scrolled to. */
export function GrowthRings({ drawing, decades }: { drawing: string; decades: Decade[] }) {
  const reduced = useReducedMotion();
  const holder = useRef<HTMLDivElement>(null);
  const fade = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Once someone picks a decade, the rings keep forming but the words stay where they chose. */
  const picked = useRef(false);
  const [current, setCurrent] = useState(decades.length - 1);
  const [caption, setCaption] = useState(decades.length - 1);

  function choose(next: number) {
    picked.current = true;
    setCurrent(next);
    clearTimeout(fade.current);
    if (reduced) setCaption(next);
    else fade.current = setTimeout(() => setCaption(next), CAPTION_MS);
  }

  function onMouseOver(event: MouseEvent) {
    const ring = (event.target as Element).closest(".dec");
    const rings = [...(holder.current?.querySelectorAll(".dec") ?? [])];
    const next = ring ? rings.indexOf(ring) : -1;
    if (next >= 0 && next !== current) choose(next);
  }

  useEffect(() => {
    holder.current?.querySelectorAll(".dec").forEach((ring, i) => ring.classList.toggle("cur", i === current));
  }, [current]);

  useEffect(() => () => clearTimeout(fade.current), []);

  useEffect(() => {
    const svg = holder.current?.querySelector("svg");
    if (!svg || reduced) return;
    const box = svg.getBoundingClientRect();
    const alreadySeen = box.top < window.innerHeight * 0.8;
    if (alreadySeen) return;

    const rings = [...svg.querySelectorAll<SVGGElement>(".dec")];
    const edges = rings.map((ring) => ring.querySelector<SVGPathElement>(".edge"));
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    svg.classList.add("armed");
    edges.forEach((edge) => {
      if (!edge) return;
      const length = String(edge.getTotalLength());
      edge.style.strokeDasharray = length;
      edge.style.strokeDashoffset = length;
    });

    const finish = () => {
      svg.classList.remove("armed");
      rings.forEach((ring) => ring.classList.remove("on"));
      edges.forEach((edge) => edge?.removeAttribute("style"));
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        rings.forEach((ring, i) => {
          timers.push(
            setTimeout(() => {
              ring.classList.add("on");
              const edge = edges[i];
              if (edge) edge.style.strokeDashoffset = "0";
              if (picked.current) return;
              setCurrent(i);
              timers.push(setTimeout(() => !picked.current && setCaption(i), CAPTION_MS));
            }, 400 + i * RING_MS),
          );
        });
        timers.push(setTimeout(finish, 400 + rings.length * RING_MS + 2200));
      },
      { threshold: 0.35 },
    );
    seen.observe(svg);

    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
      finish();
    };
  }, [reduced]);

  return (
    <div className="wrap grow-grid">
      <div ref={holder} onMouseOver={onMouseOver} dangerouslySetInnerHTML={{ __html: drawing }} />
      <div className={cn("gcap", current !== caption && "swap")}>
        <p className="gc-dec">{decades[caption].label}</p>
        <p className="gc-txt">{decades[caption].caption}</p>
        <div className="gc-key">
          {decades.map((decade, i) => (
            <button
              key={decade.label}
              type="button"
              aria-current={i === current}
              onClick={() => choose(i)}
              onMouseEnter={() => choose(i)}
            >
              {decade.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
