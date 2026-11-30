import type { Metadata } from "next";
import { Closing } from "./_components/Closing";
import { Album } from "./_components/Album";
import { FilmRoll } from "./_components/FilmRoll";
import { landingThread } from "./_components/content";
import { Hero } from "./_components/Hero";
import { Recipe } from "./_components/Recipe";
import { conceptHref } from "@/config/concepts";
import { LifeThread } from "./_components/LifeThread";

export const metadata: Metadata = { title: "Landing" };

/** Concept E landing page: the years turning, the album, the roll of film, the thread, the family recipe, the invitation. */
export default function ConceptELanding() {
  return (
    <main>
      <Hero />
      <Album />
      <FilmRoll />
      <LifeThread
        stops={landingThread.stops}
        intro={landingThread}
        more={{ href: conceptHref("e", "timeline"), label: landingThread.more }}
      />
      <Recipe />
      <Closing />
    </main>
  );
}
