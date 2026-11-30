import type { Metadata } from "next";
import { FamilyTree } from "../../_components/FamilyTree";

export const metadata: Metadata = { title: "Family tree" };

/** Three generations on one drawn tree. */
export default function ConceptETree() {
  return (
    <main className="pb-24">
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-10 sm:pt-16">
        <h1 className="font-e-display text-[clamp(2.8rem,6.5vw,5rem)] leading-[1] tracking-[-0.01em] text-e-ink">
          Where we all <em className="text-e-clay">come from</em>
        </h1>
        <p className="mt-3 font-e-hand text-[1.6rem] leading-none text-e-clay">Tap anyone.</p>
      </div>
      <div className="mt-6 px-3 sm:px-10">
        <FamilyTree />
      </div>
    </main>
  );
}
