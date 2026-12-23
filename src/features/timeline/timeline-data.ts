import { givenToYou } from "@/data/mock-activity";
import { family, getPerson } from "@/data/mock-family";
import type { Memory, Person } from "@/data/types";
import { plain } from "@/lib/plain";

/** A year on the timeline, with its memories. Years without any are left out. */
export type Row = { year: number; memories: Memory[] };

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

/** The memories that have every word searched for in their title, story, place, year or people. */
export function matching(memories: Memory[], query: string): Memory[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return memories;
  return memories.filter((memory) => {
    const people = memory.people.map((id) => {
      const person = getPerson(id);
      return person ? `${person.firstName} ${person.lastName}` : "";
    });
    const said = plain([memory.title, memory.text, memory.place, memory.eventDate.slice(0, 4), ...people].join(" "));
    return words.every((word) => said.includes(word));
  });
}

export function rowsOf(memories: Memory[]): Row[] {
  const rows: Row[] = [];
  for (const memory of memories) {
    const year = yearOfMemory(memory);
    if (rows.at(-1)?.year === year) rows.at(-1)!.memories.push(memory);
    else rows.push({ year, memories: [memory] });
  }
  return rows;
}

/** The years that have memories, by decade, for the jump in the bar. */
/** The years gathered under their decade, in order: the 1950s, then 1955 and 1958 under it. */
export function decadesOf(rows: Row[]): { decade: number; rows: Row[] }[] {
  const decades: { decade: number; rows: Row[] }[] = [];
  for (const row of rows) {
    const decade = decadeOf(row.year);
    const last = decades.at(-1);
    if (last?.decade === decade) last.rows.push(row);
    else decades.push({ decade, rows: [row] });
  }
  return decades;
}

export function yearsByDecade(rows: Row[]): Map<number, number[]> {
  const years = new Map<number, number[]>();
  for (const row of rows) {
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
