"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type SyntheticEvent } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface Chosen {
  id: string;
  name: string;
  dates: string;
  photo: string;
  old: boolean;
  relation: string;
  line: string;
  memories: string[];
}

const clara: Chosen = {
  id: "clara",
  name: "Clara Bennett",
  dates: "b. 1982",
  photo: "p-mother.jpg",
  old: false,
  relation: "You",
  line: "Born in Lyon. Started this tree with a shoebox of Peggy’s photographs.",
  memories: ["porch-family", "mother-baby", "beach-family"],
};

const generations = [
  { numeral: "I", years: "1919–24", top: "17%", reach: 0.18 },
  { numeral: "II", years: "1947–53", top: "37%", reach: 0.12 },
  { numeral: "III", years: "1979–84", top: "60%", reach: 0.04 },
  { numeral: "IV", years: "2011–24", top: "85%", reach: 0.22 },
];

/** The example family's own page. Still the concept's page until the tree is built here. */
const exampleTree = "/concepts-g/tree.html";

const SWAP_MS = 340;

function personFrom(event: SyntheticEvent): SVGGElement | null {
  return (event.target as Element).closest<SVGGElement>(".person");
}

function readPerson(node: SVGGElement): Chosen {
  const { id, name, dates, img, old, rel, line, mem } = node.dataset;
  return {
    id: id ?? "",
    name: name ?? "",
    dates: dates ?? "",
    photo: img ?? "",
    old: old === "1",
    relation: rel ?? "",
    line: line ?? "",
    memories: (mem ?? "").split(",").filter(Boolean),
  };
}

/** The tree with the family sitting in it, and a card about whoever is pointed at. */
export function TreeSection({ drawing }: { drawing: string }) {
  const reduced = useReducedMotion();
  const holder = useRef<HTMLDivElement>(null);
  const swap = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [shown, setShown] = useState(clara);
  const [swapping, setSwapping] = useState(false);

  function showTip(node: SVGGElement) {
    const svg = holder.current?.querySelector("svg");
    const tip = svg?.querySelector("#hw-tip");
    const from = svg?.getCTM();
    const to = node.getCTM();
    if (!tip || !from || !to) return;
    const at = from.inverse().multiply(to);
    tip.setAttribute("transform", `translate(${at.e.toFixed(1)} ${(at.f - node.getBBox().height / 2 - 4).toFixed(1)})`);
    tip.querySelector(".tn")!.textContent = node.dataset.name ?? "";
    tip.setAttribute("opacity", "1");
  }

  function hideTip() {
    holder.current?.querySelector("#hw-tip")?.setAttribute("opacity", "0");
  }

  function choose(node: SVGGElement) {
    const next = readPerson(node);
    clearTimeout(swap.current);
    if (next.id === shown.id || reduced) {
      setShown(next);
      setSwapping(false);
      return;
    }
    setSwapping(true);
    swap.current = setTimeout(() => {
      setShown(next);
      setSwapping(false);
    }, SWAP_MS);
  }

  function onPoint(event: SyntheticEvent) {
    const person = personFrom(event);
    if (!person) return;
    showTip(person);
    choose(person);
  }

  function onKeyDown(event: KeyboardEvent) {
    const person = personFrom(event);
    if (!person || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    choose(person);
  }

  useEffect(() => {
    holder.current?.querySelectorAll<SVGGElement>(".person").forEach((node) => {
      node.classList.toggle("is-on", node.dataset.id === shown.id);
    });
  }, [shown.id]);

  useEffect(() => () => clearTimeout(swap.current), []);

  useEffect(() => {
    const svg = holder.current?.querySelector("svg");
    if (!svg) return;
    if (reduced) {
      svg.pauseAnimations();
      return;
    }
    svg.unpauseAnimations();
    return dropLeaves(svg);
  }, [reduced]);

  return (
    <div className="tree-layout">
      <div className="tree-stage">
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing: there is nothing for next/image to resize */}
        <img className="rings-bg" src="/landing/rings-behind-tree.svg" alt="" loading="lazy" />
        {generations.map(({ numeral, years, top, reach }) => (
          <div key={numeral} className="gen" style={{ "--t": top, "--reach": reach } as CSSProperties}>
            <div className="gn">
              <b>{numeral}</b>
              <span>{years}</span>
            </div>
            <i className="lead" />
          </div>
        ))}
        <div
          ref={holder}
          onMouseOver={onPoint}
          onMouseOut={hideTip}
          onFocus={onPoint}
          onBlur={hideTip}
          onClick={onPoint}
          onKeyDown={onKeyDown}
          dangerouslySetInnerHTML={{ __html: drawing }}
        />
      </div>
      <aside className={cn("pcard", swapping && "swap")} aria-live="polite">
        <div className="frame">
          <div className="pc-in">
            <div className="pc-ph">
              <Image className={shown.old ? "old" : undefined} src={`/photos/${shown.photo}`} alt="" width={276} height={276} />
            </div>
            <p className="pc-rel">{shown.relation}</p>
            <p className="pc-name">{shown.name}</p>
            <p className="pc-dates">{shown.dates}</p>
            <p className="pc-line">{shown.line}</p>
            <div className="pc-mem">
              {shown.memories.map((memory) => (
                <Image
                  key={memory}
                  className={memory.startsWith("v-") ? "old" : undefined}
                  src={`/photos/${memory}.jpg`}
                  alt=""
                  width={116}
                  height={116}
                />
              ))}
            </div>
            <a className="pc-link" href={exampleTree}>
              Open in the tree →
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}

const spots = [
  [258, 102],
  [944, 102],
  [596, 118],
  [168, 302],
  [1022, 296],
  [86, 650],
  [1116, 644],
  [430, 142],
  [790, 138],
];
const leafColours = ["#1F3A2E", "#A9B49E", "#1F3A2E"];

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Now and then a leaf lets go of a branch. Returns what stops it. */
function dropLeaves(svg: SVGSVGElement): () => void {
  const layer = svg.querySelector("#falling");
  if (!layer) return () => {};
  let visible = false;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  seen.observe(svg);

  function drop(into: Element) {
    if (visible && into.childNodes.length < 3) {
      const [x0, y0] = pick(spots);
      const leaf = document.createElementNS("http://www.w3.org/2000/svg", "use");
      const look = { href: "#leaf", width: "60", height: "108", x: "-30", y: "-104", fill: pick(leafColours) };
      Object.entries(look).forEach(([name, value]) => leaf.setAttribute(name, value));
      into.appendChild(leaf);

      const start = performance.now();
      const lasts = 7000 + Math.random() * 3000;
      const dx = (Math.random() - 0.5) * 140;
      const sway = 20 + Math.random() * 30;
      const turn0 = Math.random() * 360;
      const turn = (Math.random() < 0.5 ? -1 : 1) * (160 + Math.random() * 200);
      const fall = 420 + Math.random() * 260;
      const scale = 0.45 + Math.random() * 0.25;
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / lasts));
        const x = x0 + dx * t + Math.sin(t * 9) * sway;
        const squash = scale * Math.max(0.3, Math.abs(Math.cos(t * 7)));
        leaf.setAttribute("transform", `translate(${x} ${y0 + fall * t}) rotate(${turn0 + turn * t}) scale(${squash} ${scale})`);
        leaf.setAttribute("opacity", String(t < 0.1 ? t * 10 : t > 0.8 ? (1 - t) * 5 : 1));
        if (t < 1 && !stopped) requestAnimationFrame(step);
        else leaf.remove();
      };
      step(start);
    }
    timer = setTimeout(() => drop(into), 4500 + Math.random() * 4000);
  }
  timer = setTimeout(() => drop(layer), 2500);

  return () => {
    stopped = true;
    clearTimeout(timer);
    seen.disconnect();
  };
}
