"use client";

import { useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * The admin dashboard's few charts, drawn in the app's own colours: one hue to a chart, so no legend is needed and
 * the title names what is shown. Each answers hover with the exact number, and carries the same numbers as a table
 * for screen readers.
 */

export interface Point {
  /** Under the mark, e.g. "Jan" */
  short: string;
  /** In the tooltip and the table, e.g. "January 2026" */
  full: string;
  value: number;
  /** Still filling, like the month under way: drawn lighter */
  partial?: boolean;
}

/** Three or four round steps from zero to just above the largest value. */
function scale(max: number): number[] {
  const rough = Math.max(max, 1) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough;
  const top = Math.ceil(max / step) * step || step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, at) => at * step);
}

function Frame({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <figure className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] content-start rounded-xl bg-paper p-5 ring-1 ring-line">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-display text-xl text-ink">{title}</span>
        {aside && <span className="text-sm text-ink-soft lining-nums">{aside}</span>}
      </figcaption>
      {children}
    </figure>
  );
}

function Table({ points, unit }: { points: Point[]; unit: string }) {
  return (
    <table className="sr-only">
      <thead>
        <tr>
          <th scope="col">Month</th>
          <th scope="col">{unit}</th>
        </tr>
      </thead>
      <tbody>
        {points.map((point) => (
          <tr key={point.full}>
            <th scope="row">{point.full}</th>
            <td>{point.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The value lines behind a chart, faint, with their numbers on the left. */
function Grid({ steps }: { steps: number[] }) {
  const top = steps.at(-1) ?? 1;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {steps.map((step) => (
        <span
          key={step}
          className={cn("absolute inset-x-0 border-t", step === 0 ? "border-line-strong" : "border-line/70")}
          style={{ bottom: `${(step / top) * 100}%` }}
        >
          <span className="absolute -top-2.5 -left-9 w-7 text-right text-sm leading-5 text-ink-soft lining-nums">
            {step}
          </span>
        </span>
      ))}
    </div>
  );
}

function Tip({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute z-10 rounded-md bg-forest-deep px-2.5 py-1.5 text-sm whitespace-nowrap text-on-forest shadow-over",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  );
}

/** Columns, one to a month: how many of something were added. */
export function ColumnChart({
  title,
  aside,
  points,
  unit,
}: {
  title: string;
  aside?: ReactNode;
  points: Point[];
  /** What is counted, e.g. "memories" */
  unit: string;
}) {
  const steps = scale(Math.max(...points.map((point) => point.value)));
  const top = steps.at(-1) ?? 1;
  return (
    <Frame title={title} aside={aside}>
      <div aria-hidden="true" className="mt-6 pl-9">
        <div className="relative h-48">
          <Grid steps={steps} />
          <div className="absolute inset-0 flex items-end gap-2 sm:gap-3.5">
            {points.map((point) => {
              const height = (point.value / top) * 100;
              return (
                <span key={point.full} className="group relative flex h-full min-w-0 flex-1 items-end">
                  <span
                    className={cn(
                      "block w-full rounded-t-[4px] transition-colors",
                      point.partial ? "bg-forest/30 group-hover:bg-forest/45" : "bg-forest/80 group-hover:bg-forest",
                    )}
                    style={{ height: `${Math.max(height, 1)}%` }}
                  />
                  <Tip
                    className="left-1/2 hidden -translate-x-1/2 group-hover:block"
                    style={{ bottom: `calc(${height}% + 0.5rem)` }}
                  >
                    {point.full}: <span className="font-semibold lining-nums">{point.value}</span> {unit}
                    {point.partial && " so far"}
                  </Tip>
                </span>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex gap-2 sm:gap-3.5">
          {points.map((point) => (
            <span key={point.full} className="min-w-0 flex-1 text-center text-sm text-ink-soft max-sm:even:invisible">
              {point.short}
            </span>
          ))}
        </div>
      </div>
      <Table points={points} unit={unit} />
    </Frame>
  );
}

/** A line through the months: how a total grew. Hover shows the month under the pointer. */
export function LineChart({
  title,
  aside,
  points,
  unit,
}: {
  title: string;
  aside?: ReactNode;
  points: Point[];
  unit: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const steps = scale(Math.max(...points.map((point) => point.value)));
  const top = steps.at(-1) ?? 1;
  const last = points.length - 1;
  const x = (index: number) => (last ? (index / last) * 100 : 50);
  const y = (value: number) => 100 - (value / top) * 100;
  const line = points.map((point, index) => `${index ? "L" : "M"}${x(index)},${y(point.value)}`).join(" ");
  const shown = at === null ? null : points[at];

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    setAt(Math.min(last, Math.max(0, Math.round(share * last))));
  }

  return (
    <Frame title={title} aside={aside}>
      <div aria-hidden="true" className="mt-6 pl-9">
        <div className="relative h-48" onPointerMove={follow} onPointerLeave={() => setAt(null)}>
          <Grid steps={steps} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <path d={`${line} L100,100 L0,100 Z`} className="fill-forest/6" />
            <path
              d={line}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-forest"
            />
          </svg>
          {shown && at !== null && (
            <>
              <span className="absolute inset-y-0 w-px bg-ink-soft/40" style={{ left: `${x(at)}%` }} />
              <span
                className="absolute size-3 -translate-1/2 rounded-full border-2 border-paper bg-forest"
                style={{ left: `${x(at)}%`, top: `${y(shown.value)}%` }}
              />
              <Tip
                className={cn("-top-2 -translate-y-full", at > last / 2 ? "-translate-x-full" : "")}
                style={{ left: `${x(at)}%` }}
              >
                {shown.full}: <span className="font-semibold lining-nums">{shown.value}</span> {unit}
              </Tip>
            </>
          )}
        </div>
        <div className="relative mt-2 h-5">
          {/* Every other month, so the names never run into each other. */}
          {points.map((point, index) =>
            index % 2 ? null : (
              <span
                key={point.full}
                className="absolute top-0 -translate-x-1/2 text-sm leading-5 text-ink-soft"
                style={{ left: `${x(index)}%` }}
              >
                {point.short}
              </span>
            ),
          )}
        </div>
      </div>
      <Table points={points} unit={unit} />
    </Frame>
  );
}

/** Bars across, each with its name and number written beside it, largest first. */
export function BarList({
  title,
  aside,
  rows,
  tone = "forest",
}: {
  title: string;
  aside?: ReactNode;
  rows: { name: ReactNode; key: string; value: number; words: string }[];
  tone?: "forest" | "gold";
}) {
  const most = Math.max(...rows.map((row) => row.value), 1);
  return (
    <Frame title={title} aside={aside}>
      <ul className="mt-5 grid gap-4">
        {rows.map((row) => (
          <li key={row.key} className="grid gap-1.5">
            <span className="flex items-baseline justify-between gap-4">
              <span className="truncate text-ink">{row.name}</span>
              <span className="shrink-0 text-sm text-ink-soft lining-nums">{row.words}</span>
            </span>
            <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-linen">
              <span
                className={cn("block h-full rounded-full", tone === "gold" ? "bg-gold" : "bg-forest/80")}
                style={{ width: `${row.value ? Math.max(2, (row.value / most) * 100) : 0}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
