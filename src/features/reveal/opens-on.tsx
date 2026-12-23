"use client";

import { Suspense } from "react";
import { formatDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";

/** "Opens 14 June 2034" until that day comes, "Opened 18 September 2026" from then on. */
export function OpensOn({ day }: { day: string }) {
  return (
    <Suspense fallback={`Opens ${formatDate(day)}`}>
      <Said day={day} />
    </Suspense>
  );
}

function Said({ day }: { day: string }) {
  return `${day <= useToday() ? "Opened" : "Opens"} ${formatDate(day)}`;
}
