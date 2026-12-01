import type { Metadata } from "next";
import { Ledger } from "../../_components/Ledger";

export const metadata: Metadata = { title: "Timeline" };

/** Every memory of the family, written into one ledger, decade by decade. */
export default function ConceptFTimeline() {
  return (
    <main className="pb-24">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16">
        <h1 className="font-f-title text-[clamp(2.8rem,6.4vw,5rem)] leading-[1] text-f-ink">
          Every year, <em className="text-[#8a5a2b]">written down</em>.
        </h1>
      </div>
      <Ledger />
    </main>
  );
}
