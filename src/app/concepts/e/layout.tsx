import type { Metadata } from "next";
import { Caveat, Hanken_Grotesk, Homemade_Apple, Pinyon_Script, Playfair_Display } from "next/font/google";

/** The display serif: classic, warm, with a beautiful italic. */
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
});

/** Old pen handwriting, for the letter. */
const homemade = Homemade_Apple({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-homemade",
});

/** Copperplate script, for the address on the envelope. */
const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
});

export const metadata: Metadata = {
  title: { default: "Concept E · The Thread", template: "%s · Concept E" },
};

export default function ConceptELayout({ children }: LayoutProps<"/concepts/e">) {
  return (
    <div
      className={`concept-e ${playfair.variable} ${hanken.variable} ${caveat.variable} ${homemade.variable} ${pinyon.variable} min-h-[calc(100svh-var(--proto-bar))] bg-e-cream font-e-sans text-[18px] leading-[1.65] text-e-ink sm:text-[19px]`}
    >
      {children}
    </div>
  );
}
