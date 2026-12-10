import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { treeDrawing } from "@/features/landing/art";
import { Hero } from "@/features/landing/hero";
import { LettersSection } from "@/features/landing/letters-section";
import { PhotoLine } from "@/features/landing/photo-line";
import { Seam } from "@/features/landing/seam";
import { FinalCall, Grandparents, HowItWorks, PrivateAndSafe, WhatItIs } from "@/features/landing/story-sections";
import { TreeSection } from "@/features/landing/tree-section";
import { platform } from "@/config/platform";
import "@/features/landing/landing.css";

export const metadata: Metadata = {
  title: { absolute: `${platform.name} · A private home for your family's memories` },
};

export default function LandingPage() {
  return (
    <div className="lp">
      <SiteHeader />
      <main>
        <Hero />
        <Seam from="forest" to="ivory" curve="a" />

        <section className="tree-sec" id="tree" aria-labelledby="tree-title">
          <div className="sec-head wrap">
            <h2 id="tree-title">
              Everyone has <em>a branch.</em>
            </h2>
            <p>Each person has a place of their own, with their photos, their stories and the people they belong to.</p>
          </div>
          <TreeSection drawing={treeDrawing} />
          <div className="tree-note">
            <a href="/concepts-g/tree.html">Explore the whole tree →</a>
          </div>
        </section>
        <Seam from="ivory" to="linen" curve="c" />

        <WhatItIs />
        <Seam from="linen" to="ivory" curve="d" />

        <Grandparents />
        <Seam from="ivory" to="sage-light" curve="b" />

        <section className="line-sec" id="timeline" aria-labelledby="line-title">
          <div className="sec-head">
            <h2 id="line-title">
              A century, <em>one year at a time.</em>
            </h2>
            <p>Every photo, video and story finds its place by the year it happened. Press a photo to read the back.</p>
          </div>
          <PhotoLine />
        </section>
        <Seam from="sage-light" to="forest" curve="d" />

        <LettersSection />
        <Seam from="forest" to="ivory" curve="a" />

        <HowItWorks />
        <Seam from="ivory" to="sage-light" curve="b" />

        <PrivateAndSafe />
        <Seam from="sage-light" to="forest-deep" curve="c" />

        <FinalCall />
      </main>
      <SiteFooter />
    </div>
  );
}
