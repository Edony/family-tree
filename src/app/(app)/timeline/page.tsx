import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "Timeline" };

export default function TimelinePage() {
  return <ComingSoon title="Timeline" text="Every memory of the family, in the order it happened." />;
}
