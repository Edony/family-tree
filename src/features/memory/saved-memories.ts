"use client";

import { useSyncExternalStore } from "react";
import type { Memory } from "@/data/types";

/*
 * While there is no back end, a memory saved on the Add or Edit page is kept in this browser tab,
 * so the Memory page can show it straight away. Photos chosen on the device last until the tab is reloaded.
 */

const KEY = "saved-memories";
let kept: Record<string, Memory> | null = null;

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
}

export function keepMemory(memory: Memory) {
  write({ ...all(), [memory.id]: memory });
}

export function forgetMemory(id: string) {
  const rest = { ...all() };
  delete rest[id];
  write(rest);
}

const nothing = () => () => {};

/** The saved version of a memory, once the page is in the browser. On the server there is none. */
export function useSavedMemory(id: string): Memory | undefined {
  return useSyncExternalStore(
    nothing,
    () => all()[id],
    () => undefined,
  );
}

/** False on the server and while the page first appears, true from then on. */
export function useInBrowser(): boolean {
  return useSyncExternalStore(
    nothing,
    () => true,
    () => false,
  );
}
