"use client";

import { currentPersonId, drafts as sampleDrafts, family, fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import type { Choice } from "@/components/ui";
import { useSavedMemories } from "@/features/memory/saved-memories";
import { useToday } from "@/lib/use-today";
import { useVaultStore } from "./vault-store";

export const VAULT = "/vault";

export const views = [
  { id: "all", label: "All" },
  { id: "private", label: "Private" },
  { id: "drafts", label: "Drafts" },
  { id: "waiting", label: "Waiting to be revealed" },
  { id: "shared", label: "Shared with family" },
] as const;

export type View = (typeof views)[number]["id"];

export const isView = (value: string | null): value is View => views.some((view) => view.id === value);

/** Still sealed today: kept for a day that has not come, or for after its author's passing. */
export const isWaiting = (memory: Memory, today: string) =>
  memory.privacy === "after-passing" || (memory.privacy === "on-date" && (memory.reveal?.opensOn ?? "") > today);

const inView: Record<Exclude<View, "drafts">, (memory: Memory, today: string) => boolean> = {
  all: () => true,
  private: (memory) => memory.privacy === "me",
  waiting: isWaiting,
  shared: (memory, today) =>
    memory.privacy === "family" ||
    (memory.privacy === "on-date" && memory.reveal?.to === "family" && !isWaiting(memory, today)),
};

/** The one added last on top. Those of the same day keep the order they come in, which is newest first too. */
const newestFirst = (a: Memory, b: Memory) => b.addedOn.localeCompare(a.addedOn);

/** By the day they open, the nearest first; those for after passing last. */
const opensFirst = (a: Memory, b: Memory) => (a.reveal?.opensOn ?? "9999").localeCompare(b.reveal?.opensOn ?? "9999");

/**
 * Everything this member has added, as it stands in this tab: the family's sample memories and drafts,
 * with what they saved, kept as drafts or deleted here. It reads the visitor's clock, so it waits in a Suspense.
 */
export function useVault() {
  const today = useToday();
  const saved = useSavedMemories();
  const { drafts: keptDrafts, deleted } = useVaultStore();
  const gone = (memory: Memory) => deleted.includes(memory.id) || memory.addedBy !== currentPersonId;

  const sample = family.memories.map((memory) => saved[memory.id] ?? memory);
  const added = Object.values(saved)
    .filter((memory) => !family.memories.some((each) => each.id === memory.id))
    .reverse();
  const draftIds = new Set([...Object.keys(keptDrafts).reverse(), ...sampleDrafts.map((draft) => draft.id)]);
  // A draft that was then saved is a memory now, and leaves Drafts.
  const memories = [...added, ...sample].filter((memory) => !gone(memory)).sort(newestFirst);
  const drafts = [...draftIds]
    .map((id) => keptDrafts[id] ?? (saved[id] ? undefined : sampleDrafts.find((draft) => draft.id === id)))
    .filter((draft): draft is Memory => draft !== undefined && !gone(draft))
    .sort(newestFirst);

  const counts = Object.fromEntries(
    views.map(({ id }) => [id, id === "drafts" ? drafts.length : memories.filter((m) => inView[id](m, today)).length]),
  ) as Record<View, number>;

  function shown(view: View) {
    const list = view === "drafts" ? drafts : memories.filter((memory) => inView[view](memory, today));
    return view === "waiting" ? list.toSorted(opensFirst) : list;
  }

  return { today, memories, drafts, counts, shown };
}

/* ------------------------------------------------------------------ Filters */

export interface Filters {
  type: string;
  person: string;
  year: string;
}

export const noFilters: Filters = { type: "", person: "", year: "" };

export const kindOf = (memory: Memory) => (memory.video ? "video" : memory.photo ? "photo" : "written");

export const typeChoices: Choice[] = [
  { value: "", label: "All kinds" },
  { value: "photo", label: "Photos" },
  { value: "video", label: "Videos" },
  { value: "written", label: "Written stories" },
];

/** The people and years that appear in these memories, to choose from. */
export function choicesFrom(memories: Memory[]) {
  const ids = [...new Set(memories.flatMap((memory) => memory.people))];
  const people = ids
    .map(getPerson)
    .filter((person) => person !== undefined)
    .toSorted((a, b) => a.firstName.localeCompare(b.firstName))
    .map((person) => ({ value: person.id, label: fullName(person) }));
  const years = [...new Set(memories.map((memory) => memory.eventDate.slice(0, 4)))]
    .toSorted((a, b) => b.localeCompare(a))
    .map((year) => ({ value: year, label: year }));
  return {
    people: [{ value: "", label: "Everyone" }, ...people],
    years: [{ value: "", label: "All years" }, ...years],
  };
}

export function filtered(memories: Memory[], filters: Filters): Memory[] {
  return memories.filter(
    (memory) =>
      (!filters.type || kindOf(memory) === filters.type) &&
      (!filters.person || memory.people.includes(filters.person)) &&
      (!filters.year || memory.eventDate.startsWith(filters.year)),
  );
}
