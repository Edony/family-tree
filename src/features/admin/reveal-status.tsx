"use client";

import { Badge } from "@/components/ui";
import { dayFrom, useRules, useToday, type RevealStatus } from "./admin-store";

/** How far into the waiting days a request is, as a bar and in words. */
export function WaitingBar({ daysAgo, wide = false }: { daysAgo: number; wide?: boolean }) {
  const today = useToday();
  const days = useRules().waitingDays;
  const day = Math.min(daysAgo + 1, days);
  return (
    <span className="grid gap-1.5">
      <span className="text-sm text-ink">
        Day <span className="lining-nums">{day}</span> of {days}
        {today !== null && (
          <span className="text-ink-soft">
            {" "}
            · can be confirmed from <span className="lining-nums">{dayFrom(today, days - daysAgo)}</span>
          </span>
        )}
      </span>
      <span
        role="meter"
        aria-label="Waiting period"
        aria-valuenow={day}
        aria-valuemin={0}
        aria-valuemax={days}
        className={
          wide
            ? "block h-2 w-full overflow-hidden rounded-full bg-linen"
            : "block h-1.5 w-40 overflow-hidden rounded-full bg-linen"
        }
      >
        <span className="block h-full rounded-full bg-gold" style={{ width: `${(day / days) * 100}%` }} />
      </span>
    </span>
  );
}

/** Where a Reveal After Passing request stands. */
export function RevealBadge({ status }: { status: Exclude<RevealStatus, "waiting"> }) {
  const tone = status === "ready" ? "gold" : status === "confirmed" ? "forest" : undefined;
  const words = {
    ready: "Ready to confirm",
    confirmed: "Confirmed",
    rejected: "Rejected",
    "still-here": "Closed: still here",
  };
  return (
    <Badge tone={tone} className="justify-self-start">
      {words[status]}
    </Badge>
  );
}
