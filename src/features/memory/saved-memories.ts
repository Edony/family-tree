"use client";

import { useSyncExternalStore } from "react";
import type { Memory } from "@/data/types";

/*
 * While there is no back end, a memory saved on the Add or Edit page is kept in this browser tab,
 * so the Memory page can show it straight away. Photos chosen on the device last until the tab is reloaded.
 */

const KEY = "saved-memories";
let kept: Record<string, Memory> | null = null;
const listeners = new Set<() => void>();

function all(): Record<string, Memory> {
  if (!kept) {
    try {
      kept = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Record<string, Memory>;
    } catch {
      kept = {};
    }
  }
  return kept;
}

function write(next: Record<string, Memory>) {
  kept = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function keepMemory(memory: Memory) {
  write({ ...all(), [memory.id]: memory });
}

/** The saved version of a memory, read once. */
export const savedMemory = (id: string): Memory | undefined => all()[id];

export function forgetMemory(id: string) {
  const rest = { ...all() };
  delete rest[id];
  write(rest);
}

/** The saved version of a memory, once the page is in the browser. On the server there is none. */
export function useSavedMemory(id: string): Memory | undefined {
  return useSyncExternalStore(
    subscribe,
    () => all()[id],
    () => undefined,
  );
}

const none: Record<string, Memory> = {};

/** Every memory saved in this tab, by id. None on the server. */
export function useSavedMemories(): Record<string, Memory> {
  return useSyncExternalStore(subscribe, all, () => none);
}

const nothing = () => () => {};

/** False on the server and while the page first appears, true from then on. */
export function useInBrowser(): boolean {
  return useSyncExternalStore(
    nothing,
    () => true,
    () => false,
  );
}
