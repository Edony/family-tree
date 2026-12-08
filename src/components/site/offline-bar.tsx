"use client";

import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(change: () => void) {
  window.addEventListener("online", change);
  window.addEventListener("offline", change);
  return () => {
    window.removeEventListener("online", change);
    window.removeEventListener("offline", change);
  };
}

/**
 * A quiet line at the top of every page while the device has no internet, gone again once it is back.
 * The words are read aloud as it appears, so no one wonders why a save didn't go through.
 */
export function OfflineBar() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      {!online && (
        <p className="flex max-w-3xl items-center gap-2.5 rounded-2xl bg-forest-deep px-5 py-2.5 text-pretty text-on-forest shadow-over sm:rounded-full">
          <WifiOff aria-hidden="true" className="size-5 shrink-0" />
          You’re offline. Nothing is lost, and saving works again once you’re back.
        </p>
      )}
    </div>
  );
}
