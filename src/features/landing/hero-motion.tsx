"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** The prints lean a little with the pointer, closer ones more. */
export function MovingStage({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);

  function move(nx: number, ny: number) {
    stage.current?.querySelectorAll<HTMLElement>(".print").forEach((print) => {
      const depth = Number(print.dataset.depth);
      print.style.setProperty("--px", `${(-nx * depth).toFixed(1)}px`);
      print.style.setProperty("--py", `${(-ny * depth).toFixed(1)}px`);
    });
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    move((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
  }

  return (
    <div ref={stage} className="stage" onPointerMove={onPointerMove} onPointerLeave={() => move(0, 0)}>
      {children}
    </div>
  );
}

interface Leaf {
  x: number;
  y: number;
  scale: number;
  fall: number;
  angle: number;
  spin: number;
  sway: number;
  phase: number;
  phaseSpeed: number;
  colour: string;
  flip: number;
}

const colours = ["rgba(169,180,158,.55)", "rgba(220,224,210,.38)", "rgba(176,138,98,.45)", "rgba(169,180,158,.35)"];

/** A few leaves drifting and turning across the green. */
export function DriftingLeaves() {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const pen = node?.getContext("2d");
    if (!node || !pen || reduced) return;

    const shape = new Path2D("M0 0C-20-14-30-52-2-102C28-56 22-16 0 0Z");
    const rib = new Path2D("M0-2L-1-94");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let leaves: Leaf[] = [];
    let frame = 0;

    const make = (anywhere: boolean): Leaf => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -30 - Math.random() * 80,
      scale: 0.16 + Math.random() * 0.16,
      fall: 0.18 + Math.random() * 0.28,
      angle: Math.random() * 6.28,
      spin: (Math.random() - 0.5) * 0.012,
      sway: 10 + Math.random() * 26,
      phase: Math.random() * 6.28,
      phaseSpeed: 0.004 + Math.random() * 0.006,
      colour: colours[Math.floor(Math.random() * colours.length)],
      flip: Math.random() * 6.28,
    });

    const draw = () => {
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, width, height);
      leaves.forEach((leaf, i) => {
        leaf.y += leaf.fall;
        leaf.phase += leaf.phaseSpeed;
        leaf.angle += leaf.spin + Math.sin(leaf.phase) * 0.004;
        leaf.flip += 0.012;
        pen.save();
        pen.translate(leaf.x + Math.sin(leaf.phase) * leaf.sway, leaf.y);
        pen.rotate(leaf.angle);
        pen.scale(leaf.scale * Math.max(0.25, Math.abs(Math.cos(leaf.flip))), leaf.scale);
        pen.fillStyle = leaf.colour;
        pen.fill(shape);
        pen.strokeStyle = "rgba(21,41,31,.25)";
        pen.lineWidth = 2;
        pen.stroke(rib);
        pen.restore();
        if (leaf.y > height + 40) leaves[i] = make(false);
      });
      frame = requestAnimationFrame(draw);
    };

    const resized = new ResizeObserver(() => {
      const box = node.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = box.width;
      height = box.height;
      node.width = width * dpr;
      node.height = height * dpr;
      leaves = Array.from({ length: width < 700 ? 8 : 13 }, () => make(true));
    });
    resized.observe(node);

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) draw();
    });
    seen.observe(node);

    return () => {
      resized.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return <canvas ref={canvas} className="drift" aria-hidden="true" />;
}
