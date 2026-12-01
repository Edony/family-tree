import type { Metadata } from "next";
import { AtticChest } from "./_components/AtticChest";
import { Closing } from "./_components/Closing";
import { Guestbook } from "./_components/Guestbook";
import { HallwayHero } from "./_components/HallwayHero";

export const metadata: Metadata = { title: "Landing" };

/** Concept F landing page: the hallway of portraits, the guestbook, the chest in the attic, and the key. */
export default function ConceptFLanding() {
  return (
    <main>
      <HallwayHero />
      <Guestbook />
      <AtticChest />
      <Closing />
    </main>
  );
}
