"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};

/**
 * Shown only in the browser, once the page has loaded. For Hannah, with the member demo account: the server draws
 * the pages as Clara sees them, so hers are drawn in the browser alone.
 */
export function AfterLoad({ children }: { children: ReactNode }) {
  const loaded = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return loaded ? children : null;
}
