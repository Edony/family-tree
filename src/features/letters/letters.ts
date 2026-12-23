"use client";

import { givenToYou, type Kept } from "@/data/mock-activity";
import { family, getPerson } from "@/data/mock-family";
import type { Memory, Person } from "@/data/types";
import { useToday } from "@/lib/use-today";
import { useOpenedIds } from "@/features/reveal/opened";

export const LETTERS = "/letters";

export interface Letter extends Kept {
  memory: Memory;
  by: Person;
  /** Given after its author's passing, rather than on a day they chose */
  afterPassing: boolean;
}

const letters: Letter[] = givenToYou.flatMap((kept) => {
  const memory = family.memories.find((each) => each.id === kept.id);
  const by = getPerson(kept.from);
  return memory && by ? [{ ...kept, memory, by, afterPassing: memory.privacy === "after-passing" }] : [];
});

/**
 * The letters left for this member, in three piles: waiting to be opened, still to come, and opened.
 * A letter still to come is shown only when its author chose to let them know; a surprise stays hidden.
 * It reads the visitor's own clock, so it waits in the nearest Suspense.
 */
export function useLetters() {
  const today = useToday();
  const opened = useOpenedIds() ?? [];
  const due = letters.filter((letter) => letter.opensOn <= today);
  return {
    waiting: due.filter((letter) => !opened.includes(letter.id)).toSorted((a, b) => b.opensOn.localeCompare(a.opensOn)),
    coming: letters
      .filter((letter) => letter.opensOn > today && letter.memory.reveal?.tell)
      .toSorted((a, b) => a.opensOn.localeCompare(b.opensOn)),
    opened: due.filter((letter) => opened.includes(letter.id)).toSorted((a, b) => b.opensOn.localeCompare(a.opensOn)),
  };
}

/** Where a waiting letter is opened: its own screen, the first time. */
export const openHref = (letter: Letter) => `/reveal/${letter.id}`;
