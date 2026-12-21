"use client";

import { useSyncExternalStore } from "react";
import { family, getPerson } from "@/data/mock-family";
import { notices, type Notice } from "@/data/mock-notifications";
import type { Person } from "@/data/types";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { yearOf } from "@/lib/dates";

/*
 * Which notifications Clara has read, kept in this browser tab while there is no back end,
 * and whether she has said she is still here after the report about her account.
 */

const KEY = "notifications";

interface Kept {
  read: string[];
  stillHere: boolean;
}

const start: Kept = { read: [], stillHere: false };
let state: Kept | null = null;
const listeners = new Set<() => void>();

function read(): Kept {
  if (!state) {
    try {
      state = { ...start, ...(JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Partial<Kept>) };
    } catch {
      state = start;
    }
  }
  return state;
}

function write(change: Partial<Kept>) {
  state = { ...read(), ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function markRead(id: string) {
  const { read: done } = read();
  if (!done.includes(id)) write({ read: [...done, id] });
}

export function markAllRead() {
  write({ read: notices.map((notice) => notice.id) });
}

/** Closes the report about the member's account: nothing is opened. */
export function stillHere() {
  const { read: done } = read();
  write({ stillHere: true, read: [...done, "n-report"] });
}

/** One notification as it is shown: what it says, where it leads, and whether it is new. */
export interface Told extends Notice {
  unread: boolean;
  /** The first person it is about */
  person?: Person;
  /** The sentence about the family */
  text: string;
  /** A second, quieter line */
  more?: string;
  /** Where a tap leads; none for the report */
  href?: string;
  /** The report, still waiting for an answer */
  open: boolean;
}

const names = (ids: string[]) => {
  const first = ids.map((id) => getPerson(id)?.firstName ?? "Someone");
  return first.length < 2 ? first.join("") : `${first.slice(0, -1).join(", ")} and ${first.at(-1)}`;
};

const pronoun = (person?: Person) =>
  person?.gender === "female" ? "she passes" : person?.gender === "male" ? "he passes" : "they pass";

function tell(notice: Notice, kept: Kept): Told {
  const person = getPerson(notice.from[0] ?? "");
  const who = names(notice.from);
  const memory = family.memories.find((one) => one.id === notice.memory);
  const title = memory ? `‘${memory.title}’` : "your memory";
  const unread = !notice.read && !kept.read.includes(notice.id);
  const base = { ...notice, unread, person, open: false };
  switch (notice.kind) {
    case "joined":
      return {
        ...base,
        text: `${who} accepted your invitation and joined the family.`,
        href: `/members/${notice.from[0]}`,
      };
    case "memory":
      return {
        ...base,
        // "from 1969" only when it is about another year than the one it was added in
        text:
          memory && yearOf(memory.eventDate) !== yearOf(memory.addedOn)
            ? `${who} added a memory from ${yearOf(memory.eventDate)}.`
            : `${who} added a memory.`,
        more: memory?.title,
        href: `/memories/${notice.memory}`,
      };
    case "comment":
      return {
        ...base,
        text: `${who} wrote under ${title}.`,
        more: notice.quote && `“${notice.quote}”`,
        href: `/memories/${notice.memory}`,
      };
    case "hearts":
      return { ...base, text: `${who} left a heart on ${title}.`, href: `/memories/${notice.memory}` };
    case "opened":
      return { ...base, text: `A memory ${who} kept for you has opened.`, href: `/reveal/${notice.memory}` };
    case "left":
      return {
        ...base,
        text: `${who} left a memory for you.`,
        more: "It is yours to open when you are ready.",
        href: `/reveal/${notice.memory}`,
      };
    case "asked":
      return {
        ...base,
        text: `${who} asks you: “${notice.quote}”`,
        more: "Answer in your own voice, or in a few words.",
        href: `${ADD_MEMORY}?title=${encodeURIComponent(notice.quote ?? "")}&voice=1`,
      };
    case "trusted":
      return {
        ...base,
        text: `${who} chose you as a trusted contact.`,
        more: `If ${pronoun(person)} away, you’ll be the one to let us know.`,
        href: `/members/${notice.from[0]}`,
      };
    case "report":
      return kept.stillHere
        ? {
            ...base,
            text: "Thank you for letting us know you’re still here.",
            more: "Nothing was opened, and the report is closed.",
          }
        : {
            ...base,
            open: true,
            // Named, so a mistake can be cleared up with them, and no one can report unseen.
            text: `${who} let us know you may have passed away.`,
            more: "Nothing is opened while we check. If you’re still here, please tell us.",
          };
  }
}

/** Every notification, the newest first, and how many are new. */
export function useNotifications(): { all: Told[]; unread: number } {
  const kept = useSyncExternalStore(subscribe, read, () => start);
  const all = [...notices].sort((a, b) => a.ago - b.ago).map((notice) => tell(notice, kept));
  return { all, unread: all.filter((notice) => notice.unread).length };
}

/** Now, to the minute, on this device. Null while the page is drawn on the server, so the times are never wrong. */
const minute = () => Math.floor(Date.now() / 60000) * 60000;
export function useNow(): number | null {
  return useSyncExternalStore(
    (changed) => {
      const timer = setInterval(changed, 60000);
      return () => clearInterval(timer);
    },
    minute,
    () => null,
  );
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/** "Just now", "20 minutes ago", "3 hours ago", "Yesterday", "Monday", "21 Nov". */
export function whenWords(ago: number, now: number): string {
  const then = new Date(now - ago * 60000);
  const today = new Date(now);
  if (ago < 2) return "Just now";
  if (ago < 60) return `${ago} minutes ago`;
  if (sameDay(then, today)) return ago < 120 ? "An hour ago" : `${Math.floor(ago / 60)} hours ago`;
  const yesterday = new Date(now - 24 * 3600000);
  if (sameDay(then, yesterday)) return "Yesterday";
  if (ago < 7 * 24 * 60) return weekday.format(then);
  return dayMonth.format(then);
}

export type Period = "Today" | "This week" | "Earlier";

export function periodOf(ago: number, now: number): Period {
  if (sameDay(new Date(now - ago * 60000), new Date(now))) return "Today";
  return ago < 7 * 24 * 60 ? "This week" : "Earlier";
}
