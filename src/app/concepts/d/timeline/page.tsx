import type { Metadata } from "next";
import { DTimeline } from "../_components/DTimeline";
import { DShell } from "../_components/ui";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelineD() {
  return (
    <DShell active="timeline">
      <DTimeline />
    </DShell>
  );
}
