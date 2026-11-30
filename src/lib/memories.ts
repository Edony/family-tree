import { family, featuredMemoryId, memories, people } from "@/data/family";
import type { Memory, Person } from "@/data/family";

const longDate = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const weekdayDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "1963-06-15" -> "June 15, 1963" */
export function formatDate(iso: string): string {
  return longDate.format(new Date(`${iso}T00:00:00Z`));
}

/** The frozen "today" of the prototypes, e.g. "Tuesday, November 24, 2026". */
export function todayLabel(): string {
  return weekdayDate.format(new Date(`${family.today}T00:00:00Z`));
}

export function yearOf(iso: string): number {
  return Number(iso.slice(0, 4));
}

export function getPerson(id: string): Person {
  const person = people.find((p) => p.id === id);
  if (!person) throw new Error(`Unknown person: ${id}`);
  return person;
}

/** The memory with this id. Falls back to the featured memory for unknown or sealed ones. */
export function getMemory(id?: string): Memory {
  return (
    memories.find((m) => m.id === id && !m.sealed) ??
    memories.find((m) => m.id === featuredMemoryId) ??
    memories[0]
  );
}

export const currentUser = getPerson(family.currentUserId);

/** "1938 – 2019" for someone who has passed away, otherwise "Born 1941". */
export function lifeSpan(person: Person): string {
  return person.died ? `${person.born} – ${person.died}` : `Born ${person.born}`;
}

/** Oldest first, the order the timeline uses. */
export function byEventDate(list: Memory[] = memories): Memory[] {
  return [...list].sort((a, b) => a.date.localeCompare(b.date));
}

export interface YearGroup {
  year: number;
  memories: Memory[];
}

export interface DecadeGroup {
  /** 1960, 1970 ... */
  decade: number;
  label: string;
  years: YearGroup[];
}

/** Groups memories by decade, then by year, both oldest first. */
export function groupByDecade(list: Memory[]): DecadeGroup[] {
  const decades: DecadeGroup[] = [];
  for (const memory of byEventDate(list)) {
    const year = yearOf(memory.date);
    const decade = Math.floor(year / 10) * 10;
    let d = decades.find((g) => g.decade === decade);
    if (!d) {
      d = { decade, label: `${decade}s`, years: [] };
      decades.push(d);
    }
    let y = d.years.find((g) => g.year === year);
    if (!y) {
      y = { year, memories: [] };
      d.years.push(y);
    }
    y.memories.push(memory);
  }
  return decades;
}

/** Memories that can be opened on a memory page (everything that is not sealed). */
export const openMemories = memories.filter((m) => !m.sealed);

/** The memories just before and after this one on the timeline. */
export function neighbours(memory: Memory): { earlier?: Memory; later?: Memory } {
  const ordered = byEventDate(openMemories);
  const index = ordered.findIndex((m) => m.id === memory.id);
  return { earlier: ordered[index - 1], later: ordered[index + 1] };
}

/** Route params for the memory pages: the featured memory plus one page per open memory. */
export function memoryStaticParams(): { id: string[] }[] {
  return [{ id: [] }, ...openMemories.map((m) => ({ id: [m.id] }))];
}
