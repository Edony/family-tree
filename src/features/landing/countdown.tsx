"use client";

import { Fragment, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

/** The time in whole seconds, or null until the page is running in the browser. */
function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}

const BLANK = " ";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Seconds until the next Christmas Eve, so the example never runs out. */
function untilChristmasEve(now: number): number {
  const year = new Date(now * 1000).getFullYear();
  const eveOf = (y: number) => Math.floor(new Date(y, 11, 24).getTime() / 1000);
  return (eveOf(year) > now ? eveOf(year) : eveOf(year + 1)) - now;
}

export function Countdown() {
  const now = useNow();
  const left = now === null ? null : untilChristmasEve(now);
  const show = (value: (seconds: number) => number) => (left === null ? BLANK + BLANK : pad(value(left)));
  const units = [
    { label: "days", value: show((s) => Math.floor(s / 86400)) },
    { label: "hours", value: show((s) => Math.floor((s % 86400) / 3600)) },
    { label: "minutes", value: show((s) => Math.floor((s % 3600) / 60)) },
    { label: "seconds", value: show((s) => s % 60) },
  ];
  return (
    <div className="cd" role="timer" aria-live="off" aria-label="Time until Grandma Eleanor’s letter opens">
      {units.map(({ label, value }, i) => (
        <Fragment key={label}>
          {i > 0 && (
            <span className="sep" aria-hidden="true">
              ·
            </span>
          )}
          <div className="u">
            <div className="tiles">
              {[...value].map((digit, place) => (
                <Tile key={value.length - place} digit={digit} />
              ))}
            </div>
            <span className="lab">{label}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/** One wooden tile that flips from its last digit to the new one. */
function Tile({ digit }: { digit: string }) {
  const [shown, setShown] = useState({ digit, before: digit });
  if (shown.digit !== digit) setShown({ digit, before: shown.digit });
  const flipping = shown.before !== shown.digit && shown.before !== BLANK;
  return (
    <span className="tile">
      <Half side="up" digit={shown.digit} />
      <Half side="dn" digit={flipping ? shown.before : shown.digit} />
      {flipping && (
        <Fragment key={shown.digit}>
          <Half side="up" digit={shown.before} moving />
          <Half side="dn" digit={shown.digit} moving />
        </Fragment>
      )}
    </span>
  );
}

function Half({ side, digit, moving }: { side: "up" | "dn"; digit: string; moving?: boolean }) {
  return (
    <span className={cn("half", side, moving && "leaf")} aria-hidden={moving || side === "dn" || undefined}>
      <span>{digit}</span>
    </span>
  );
}
