"use client";

import { ChevronRight, House, Inbox, Settings, ShieldCheck, UserRound, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Activity, ActivityKind } from "@/data/mock-admin";
import { cn } from "@/lib/cn";
import { FilterButton } from "@/features/vault/filter-button";
import { AdminTitle } from "./admin-shell";
import { useActivity, useDecisions } from "./admin-store";
import { Pager, usePages } from "./sortable";

const signs: Record<ActivityKind, LucideIcon> = {
  user: UserRound,
  family: House,
  request: Inbox,
  settings: Settings,
  team: ShieldCheck,
};

const kinds = [
  { value: "all", label: "Everything" },
  { value: "user", label: "People" },
  { value: "family", label: "Families" },
  { value: "request", label: "Requests" },
  { value: "settings", label: "Settings" },
  { value: "team", label: "Team" },
];

const DAY = 24 * 3600 * 1000;
const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Days since it was done: 0 for today. Only what was done in this tab has a time, and it never runs on the server. */
function daysSince(entry: Activity): number {
  if (entry.daysAgo !== undefined) return entry.daysAgo;
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return entry.at && entry.at >= midnight ? 0 : Math.ceil((midnight - (entry.at ?? 0)) / DAY);
}

function when(entry: Activity): string {
  if (entry.at) return clock.format(entry.at);
  const days = daysSince(entry);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

const groups = [
  { title: "Today", has: (days: number) => days === 0 },
  { title: "This week", has: (days: number) => days > 0 && days < 7 },
  { title: "This month", has: (days: number) => days >= 7 && days < 31 },
  { title: "Earlier", has: (days: number) => days >= 31 },
];

/** Everything the team did, newest first: so any change, above all one that can't be undone, can be traced. */
export function AdminActivity() {
  const activity = useActivity();
  const { team } = useDecisions();
  const [kind, setKind] = useState("all");
  const [who, setWho] = useState("all");
  const people = [
    { value: "all", label: "The whole team" },
    ...team.filter((member) => !member.invited).map((member) => ({ value: member.name, label: member.name })),
  ];
  const found = activity.filter(
    (entry) => (kind === "all" || entry.kind === kind) && (who === "all" || entry.by === who),
  );
  const { shown, pager } = usePages(found, 10, `${kind}|${who}`);

  return (
    <>
      <AdminTitle
        aside={
          <div className="flex flex-wrap items-center gap-2.5">
            {(kind !== "all" || who !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setKind("all");
                  setWho("all");
                }}
                className="min-h-12 cursor-pointer px-2 text-forest underline decoration-gold decoration-2 underline-offset-6 hover:decoration-forest"
              >
                Clear
              </button>
            )}
            <FilterButton label="What" icon={Inbox} options={kinds} value={kind} onChange={setKind} />
            <FilterButton label="Who" icon={Users} options={people} value={who} onChange={setWho} />
          </div>
        }
      >
        Activity
      </AdminTitle>

      <div className="mt-8 grid gap-8">
        {groups.map(({ title, has }) => {
          const entries = shown.filter((entry) => has(daysSince(entry)));
          if (!entries.length) return null;
          return (
            <section key={title} aria-labelledby={`group-${title}`}>
              <h2 id={`group-${title}`} className="text-xl text-ink">
                {title}
              </h2>
              <ul className="mt-3 grid gap-0.5 rounded-xl bg-paper p-1.5 ring-1 ring-line">
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <ActivityRow entry={entry} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <Pager {...pager} noun="entries" bare />
        {shown.length === 0 && (
          <p className="rounded-xl border-2 border-dashed border-line px-6 py-8 text-center text-ink-soft">
            Nothing like this was done yet.
          </p>
        )}
      </div>
    </>
  );
}

/** One thing the team did: who, when, and a way to where it was done. */
export function ActivityRow({ entry }: { entry: Activity }) {
  const Icon = signs[entry.kind];
  const inside = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sage-light text-forest">
        <Icon aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
      </span>
      <span className="grid min-w-0 flex-1 leading-snug">
        <span className="text-pretty text-ink">{entry.text}</span>
        <span className="text-sm text-ink-soft lining-nums">
          {entry.by} · {when(entry)}
        </span>
      </span>
    </>
  );
  const row = "flex min-h-14 items-center gap-3 rounded-lg px-3 py-2.5";
  return entry.href ? (
    <Link href={entry.href} className={cn(row, "transition-colors hover:bg-linen")}>
      {inside}
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
    </Link>
  ) : (
    <div className={row}>{inside}</div>
  );
}
