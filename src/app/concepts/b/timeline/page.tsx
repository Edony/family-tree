import type { Metadata } from "next";
import { BTimeline } from "../_components/BTimeline";
import { BShell } from "../_components/ui";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelineB() {
  return (
    <BShell active="timeline">
      <BTimeline />
    </BShell>
  );
}
