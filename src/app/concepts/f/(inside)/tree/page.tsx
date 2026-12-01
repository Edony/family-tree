import type { Metadata } from "next";
import { FamilyRecord } from "../../_components/FamilyRecord";

export const metadata: Metadata = { title: "Family tree" };

/** Three generations, written out like the family record at the front of an old family book. */
export default function ConceptFTree() {
  return (
    <main className="pb-24">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16">
        <h1 className="font-f-title text-[clamp(2.8rem,6.4vw,5rem)] leading-[1] text-f-ink">
          Who belongs to <em className="text-[#8a5a2b]">this house</em>.
        </h1>
      </div>
      <FamilyRecord />
    </main>
  );
}
