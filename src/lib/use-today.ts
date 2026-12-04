"use client";

import { use } from "react";
import { browser } from "react-dom";

/**
 * The time on this device. The server cannot know the visitor's day or hour,
 * so what depends on it is left to the browser, and waits in the nearest Suspense until then.
 */
export function useNow(): Date {
  use(browser("The time is read on the visitor's own device."));
  return new Date();
}

/** Today's date on this device, as "YYYY-MM-DD". */
export function useToday(): string {
  const now = useNow();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}
