import type { Metadata } from "next";
import { Suspense } from "react";
import { Timeline, TimelineFromAddress } from "@/features/timeline/timeline";
import "@/features/timeline/timeline.css";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelinePage() {
  return (
    <Suspense fallback={<Timeline person={null} />}>
      <TimelineFromAddress />
    </Suspense>
  );
}
