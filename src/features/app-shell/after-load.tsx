"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Loading } from "@/components/ui";

const never = () => () => {};

/**
 * Shown only in the browser, once the page has loaded. For Hannah, with the member demo account: the server draws
 * the pages as Clara sees them, so hers are drawn in the browser alone. Until then, the family's rings turn.
 */
export function AfterLoad({ children }: { children: ReactNode }) {
  const loaded = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return loaded ? children : <Loading label="Opening the family" className="min-h-dvh content-center" />;
}
