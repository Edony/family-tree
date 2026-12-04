"use client";

import { Suspense } from "react";
import { cn } from "@/lib/cn";
import { useLetters } from "./letters";

function Count({ className }: { className?: string }) {
  const { waiting } = useLetters();
  if (!waiting.length) return null;
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "grid min-w-6 place-items-center rounded-full bg-gold px-1.5 text-sm leading-6 font-semibold text-forest-deep lining-nums",
          className,
        )}
      >
        {waiting.length}
      </span>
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
