import type { Metadata } from "next";
import {
  IM_Fell_DW_Pica,
  La_Belle_Aurore,
  Sorts_Mill_Goudy,
  Special_Elite,
} from "next/font/google";

/** Titles: old book printing. */
const fellPica = IM_Fell_DW_Pica({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-fellpica",
});

/** Text: an old-style face that is easy to read. */
const goudy = Sorts_Mill_Goudy({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-goudy",
});

/** Brass plates, stamps and labels: a typewriter. */
const elite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-elite",
});

/** Postcards and notes: old handwriting. */
const aurore = La_Belle_Aurore({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-aurore",
});

export const metadata: Metadata = {
  title: { default: "Concept F · The Old House", template: "%s · Concept F" },
};

export default function ConceptFLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`concept-f ${fellPica.variable} ${goudy.variable} ${elite.variable} ${aurore.variable} min-h-[calc(100svh-var(--proto-bar))] bg-f-dark font-f-body text-[18px] leading-[1.6] text-f-cream sm:text-[19px]`}
    >
      {children}
    </div>
  );
}
