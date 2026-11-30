import type { Metadata } from "next";
import { ATimeline } from "../_components/ATimeline";
import { AShell } from "../_components/ui";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelineA() {
  return (
    <AShell active="timeline">
      <ATimeline />
    </AShell>
  );
}
