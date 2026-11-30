import type { Metadata } from "next";
import { MemoryBook } from "../../_components/MemoryBook";

export const metadata: Metadata = { title: "Timeline" };

/** Every memory of the family, by decade. */
export default function ConceptETimeline() {
  return (
    <main>
      <MemoryBook />
    </main>
  );
}
