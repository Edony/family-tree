import type { Metadata } from "next";
import { CTimeline } from "../_components/CTimeline";
import { CShell } from "../_components/ui";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelineC() {
  return (
    <CShell active="timeline">
      <CTimeline />
    </CShell>
  );
}
