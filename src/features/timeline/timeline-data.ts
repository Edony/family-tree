import { givenToYou } from "@/data/mock-activity";
import { family, getPerson } from "@/data/mock-family";
import type { Memory, Person } from "@/data/types";

/** What the timeline shows, top to bottom: a decade's heading, a year with its memories, or years with none. */
export type Row =
  | { kind: "decade"; decade: number }
  | { kind: "year"; year: number; memories: Memory[] }
  | { kind: "gap"; from: number; to: number };

export const yearOfMemory = (memory: Memory) => Number(memory.eventDate.slice(0, 4));
export const decadeOf = (year: number) => Math.floor(year / 10) * 10;

/**
 * In the order things happened, not the order they were added. A year known only roughly comes first in its year,
 * and on the same day a photo comes before words.
 */
function happenedOrder(a: Memory, b: Memory): number {
  const key = (memory: Memory) =>
    memory.dateKnown === "around" || memory.dateKnown === "year"
      ? `${memory.eventDate.slice(0, 4)}-00`
      : memory.eventDate;
  return key(a).localeCompare(key(b)) || Number(!a.photo) - Number(!b.photo) || a.title.localeCompare(b.title);
}

const letters = new Set(givenToYou.map((kept) => kept.id));

/** The whole family's memories, or one person's. Letters left for this member are kept on their own page instead. */
export function memoriesOf(person: Person | null): Memory[] {
  return family.memories
    .filter((memory) => !letters.has(memory.id) && (!person || memory.people.includes(person.id)))
    .toSorted(happenedOrder);
}

/** A long stretch with no memories is told in one quiet line, an invitation to fill it. Shorter ones need no words. */
const QUIET = 5;

export function rowsOf(memories: Memory[]): Row[] {
  const rows: Row[] = [];
  let decade: number | null = null;
  let last: number | null = null;
  const enter = (year: number) => {
    if (decadeOf(year) === decade) return;
    decade = decadeOf(year);
    rows.push({ kind: "decade", decade });
  };
  for (const memory of memories) {
    const year = yearOfMemory(memory);
    if (year === last) {
      (rows.at(-1) as Extract<Row, { kind: "year" }>).memories.push(memory);
      continue;
    }
    if (last !== null && year - last - 1 >= QUIET) {
      enter(last + 1);
      rows.push({ kind: "gap", from: last + 1, to: year - 1 });
    }
    enter(year);
    rows.push({ kind: "year", year, memories: [memory] });
    last = year;
  }
  return rows;
}

/** The years that have memories, by decade, for the jump in the bar. */
export function yearsByDecade(rows: Row[]): Map<number, number[]> {
  const years = new Map<number, number[]>();
  for (const row of rows) {
    if (row.kind !== "year") continue;
    const decade = decadeOf(row.year);
    years.set(decade, [...(years.get(decade) ?? []), row.year]);
  }
  return years;
}

/** Every decade from the family's first memory to its last, so the tiles keep their place when one is empty. */
export const allDecades = (() => {
  const years = family.memories.map(yearOfMemory);
  const decades: number[] = [];
  for (let d = decadeOf(Math.min(...years)); d <= decadeOf(Math.max(...years)); d += 10) decades.push(d);
  return decades;
})();

/** How many years the family's memories reach across, in words: "Seventy". */
export function spanInWords(): string {
  const years = family.memories.map(yearOfMemory);
  const tens = Math.floor((Math.max(...years) - Math.min(...years)) / 10);
  const words = "Ten,Ten,Twenty,Thirty,Forty,Fifty,Sixty,Seventy,Eighty,Ninety,A hundred".split(",");
  return words[Math.min(tens, words.length - 1)];
}

/** Everyone the timeline can be narrowed to, eldest first. */
export const everyone: Person[] = family.people.toSorted((a, b) => a.birthDate.localeCompare(b.birthDate));

export const personById = (id: string | null) => (id ? (getPerson(id) ?? null) : null);
