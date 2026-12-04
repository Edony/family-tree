import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "Family tree" };

export default function TreePage() {
  return <ComingSoon title="Family tree" text="Everyone in the family, and how they belong together." />;
}
