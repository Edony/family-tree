import type { Memory } from "@/data/types";

/**
 * Still sealed: left for after its author's passing, or kept for a day that had not come when it was added.
 * Only its author sees it, so the family's shared places (Home, the figures) leave it out.
 */
export function isSealed(memory: Memory): boolean {
  if (memory.privacy === "after-passing") return true;
  return memory.privacy === "on-date" && (memory.reveal?.opensOn ?? "") > memory.addedOn;
}

/** What the whole family sees on Home. */
export const shared = (memory: Memory) => !isSealed(memory);
