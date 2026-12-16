"use client";

import { useSyncExternalStore } from "react";
import { givenToYou } from "@/data/mock-activity";

/*
 * While there is no back end, the memories this member has opened are remembered in this browser,
 * so the opening screen is shown only the first time.
 */

const KEY = "opened-memories";
const openedBefore = givenToYou.filter((kept) => kept.openedBefore).map((kept) => kept.id);
const listeners = new Set<() => void>();
let opened: string | null = null;

function read(): string {
  if (opened === null) {
    try {
      // The letters opened long before these pages count as opened too.
      const ids = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
      opened = JSON.stringify([...new Set([...openedBefore, ...ids])]);
    } catch {
      opened = JSON.stringify(openedBefore);
    }
  }
  return opened;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    opened = null;
    listener();
  };
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** The moment a memory was opened from its screen, so the Memory page can come in gently. */
let lastOpened: { id: string; at: number } | null = null;

export function markOpened(id: string) {
  const ids = JSON.parse(read()) as string[];
  if (!ids.includes(id)) ids.push(id);
  opened = JSON.stringify(ids);
  try {
    localStorage.setItem(KEY, opened);
  } catch {}
  lastOpened = { id, at: Date.now() };
  listeners.forEach((listener) => listener());
}

/** True when this memory was opened on its screen a moment ago. */
export const justOpened = (id: string) => lastOpened?.id === id && Date.now() - lastOpened.at < 4000;

/** Whether a memory given to this member has been opened. Unknown (undefined) on the server. */
export function useOpened(id: string): boolean | undefined {
  return useSyncExternalStore(
    subscribe,
    () => (JSON.parse(read()) as string[]).includes(id),
    () => undefined,
  );
}

/** Every memory this member has opened from its screen. Unknown (undefined) on the server. */
export function useOpenedIds(): string[] | undefined {
  const raw = useSyncExternalStore(subscribe, read, () => undefined);
  return raw === undefined ? undefined : (JSON.parse(raw) as string[]);
}

/** A memory given to this member that still waits for its first opening. */
export const isGiven = (id: string) => givenToYou.some((kept) => kept.id === id);
