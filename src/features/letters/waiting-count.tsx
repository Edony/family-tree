"use client";

import { Suspense } from "react";
import { CountBadge } from "@/components/ui";
import { useLetters } from "./letters";

function Count({ className }: { className?: string }) {
  const { waiting } = useLetters();
  if (!waiting.length) return null;
  return (
    <>
      <CountBadge count={waiting.length} className={className} />
      <span className="sr-only">, {waiting.length} waiting</span>
    </>
  );
}

/** How many letters wait to be opened, beside the Letters link. Nothing while there are none. */
export function WaitingCount({ className }: { className?: string }) {
  return (
    <Suspense>
      <Count className={className} />
    </Suspense>
  );
}
