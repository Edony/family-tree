import { comingForYou } from "@/data/mock-activity";
import { currentPersonId, family, getPerson } from "@/data/mock-family";
import type { Memory, Person } from "@/data/types";
import { shared } from "@/lib/memories";

export interface WallMemory extends Memory {
  by: Person;
}

function withPeople(memory: Memory): WallMemory {
  return { ...memory, by: getPerson(memory.addedBy)! };
}

/** The newest memories with a photograph: Home shows what is new on the wall, not every word. */
export function latestMemories(count = 7): WallMemory[] {
  return family.memories
    .filter(shared)
    .filter((memory) => memory.photo)
    .toSorted((a, b) => b.addedOn.localeCompare(a.addedOn))
    .slice(0, count)
    .map(withPeople);
}

/**
 * "Recently added" as the concept hangs it: the newest photo tall on the left, two beside it,
 * and one wide underneath. The wide place goes to a photo taken across.
 */
export function recentlyAdded() {
  const [newest, ...rest] = latestMemories(4);
  if (!newest) return null;
  const across = Math.max(
    0,
    rest.findIndex((memory) => memory.photo!.width > memory.photo!.height * 1.15),
  );
  const wide = rest[across];
  const beside = rest.filter((_, i) => i !== across);
  return { newest, beside, wide };
}

/** Memories that happened on this day and month, in earlier years. One already in "Recently added" is not told twice. */
export function onThisDay(today: string): WallMemory[] {
  const recent = new Set(latestMemories(4).map((memory) => memory.id));
  return family.memories
    .filter(shared)
    .filter((memory) => memory.dateKnown === "day")
    .filter((memory) => memory.eventDate.slice(5) === today.slice(5) && memory.eventDate < today)
    .filter((memory) => !recent.has(memory.id))
    .toSorted((a, b) => a.eventDate.localeCompare(b.eventDate))
    .slice(0, 2)
    .map(withPeople);
}

/** The family in five figures, under the greeting. */
export function familyFigures() {
  const memories = family.memories.filter(shared);
  const years = memories.map((memory) => Number(memory.eventDate.slice(0, 4)));
  return [
    { value: family.people.length, label: "family members" },
    { value: Math.max(...family.people.map((person) => person.generation)), label: "generations" },
    { value: memories.filter((memory) => memory.photo).length, label: "photographs" },
    { value: memories.filter((memory) => memory.kind !== "photo").length, label: "stories written" },
    { value: Math.min(...years), label: "earliest memory", year: true },
  ];
}

export interface Upcoming {
  key: string;
  /** YYYY-MM-DD */
  on: string;
  person: Person;
  title: string;
  /** Something kept for this member: shown a little stronger */
  kept?: boolean;
  /** The birthday of someone who has passed away, with a way to add a memory of them */
  remembered?: boolean;
}

const DAY = 86_400_000;
const time = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

/**
 * What is coming in the next weeks: something kept for this member, and the family's birthdays, those of the people
 * who have passed away too, to remember them.
 */
export function comingUp(today: string, count = 3): (Upcoming & { inDays: number })[] {
  const year = Number(today.slice(0, 4));
  const birthdays = family.people.map((person) => {
    const thisYear = `${year}${person.birthDate.slice(4)}`;
    const on = thisYear >= today ? thisYear : `${year + 1}${person.birthDate.slice(4)}`;
    const age = Number(on.slice(0, 4)) - Number(person.birthDate.slice(0, 4));
    if (person.deathDate) {
      return { key: person.id, on, person, title: `${person.firstName} would have been ${age}`, remembered: true };
    }
    return {
      key: person.id,
      on,
      person,
      title: person.id === currentPersonId ? "Your birthday" : `${person.firstName} turns ${age}`,
    };
  });
  const kept: Upcoming[] = coming
    ? [
        {
          key: coming.id,
          on: coming.opensOn,
          person: coming.by,
          title: `A letter from ${coming.by.firstName} opens`,
          kept: true,
        },
      ]
    : [];
  return [...kept, ...birthdays]
    .map((item) => ({ ...item, inDays: Math.round((time(item.on) - time(today)) / DAY) }))
    .filter((item) => item.inDays >= 0 && item.inDays <= 120)
    .toSorted((a, b) => a.inDays - b.inDays)
    .slice(0, count);
}

export const me = getPerson(currentPersonId)!;
export const coming = comingForYou && { ...comingForYou, by: getPerson(comingForYou.from)! };
