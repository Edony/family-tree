/*
 * The family tree on its page keeps the relatives added to it in this browser, in its own shape. Someone added from
 * Family members is written there too, so they appear on the tree; someone removed is taken off it.
 */

const KEY = "family-tree-added-v1";

/** How the tree writes a person: their name, years, where they were born, their work and a few words. */
export interface TreePerson {
  n: string;
  d: string;
  born: string;
  died: string;
  job: string;
  bio: string;
  /** "born Ross", when their surname at birth was different */
  nee?: string;
  photo?: string;
}

/** Who they are, joined to whom on the tree. */
export interface TreeAdd {
  id: string;
  to: string;
  rel: "child" | "partner" | "parent" | "sibling";
  p: TreePerson;
}

function read(): TreeAdd[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(kept) ? (kept as TreeAdd[]) : [];
  } catch {
    return [];
  }
}

function write(adds: TreeAdd[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(adds));
  } catch {}
}

export const addToTree = (add: TreeAdd) => write([...read(), add]);

export const forgetOnTree = (id: string) => write(read().filter((add) => add.id !== id));
