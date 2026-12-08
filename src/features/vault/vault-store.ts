"use client";

import { useSyncExternalStore } from "react";
import type { Memory } from "@/data/types";

/*
 * While there is no back end, what a member does in their vault is kept in this browser tab:
 * the drafts they keep from the Add and Edit pages, and the memories and drafts they delete.
 */

const KEY = "vault";

interface Vault {
  /** Drafts kept in this tab, by id; they take the place of a sample draft with the same id */
  drafts: Record<string, Memory>;
  /** Ids of memories and drafts deleted in this tab */
  deleted: string[];
}

const empty: Vault = { drafts: {}, deleted: [] };
let state: Vault | null = null;
const listeners = new Set<() => void>();

function read(): Vault {
  if (!state) {
    try {
      state = { ...empty, ...(JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Partial<Vault>) };
    } catch {
      state = empty;
    }
  }
  return state;
}

function write(next: Vault) {
  state = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function keepDraft(memory: Memory) {
  const vault = read();
  write({ ...vault, drafts: { ...vault.drafts, [memory.id]: memory } });
}

/** A draft that has become a memory, or was given up. */
export function forgetDraft(id: string) {
  const drafts = { ...read().drafts };
  delete drafts[id];
  write({ ...read(), drafts });
}

export function markDeleted(id: string) {
  const vault = read();
  if (!vault.deleted.includes(id)) write({ ...vault, deleted: [...vault.deleted, id] });
}

/** What was kept and deleted in this tab. Nothing on the server. */
export function useVaultStore(): Vault {
  return useSyncExternalStore(subscribe, read, () => empty);
}
