import type { Metadata } from "next";
import { Fraunces, Source_Serif_4 } from "next/font/google";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
});

export const metadata: Metadata = {
  title: { default: "Concept A · The Album", template: "%s · Concept A" },
};

export default function ConceptALayout({ children }: LayoutProps<"/concepts/a">) {
  return (
    <div
      className={`concept-a ${fraunces.variable} ${sourceSerif.variable} min-h-[calc(100svh-var(--proto-bar))] bg-a-paper font-a-body text-[18px] leading-[1.7] text-a-ink sm:text-[19px]`}
    >
      {children}
    </div>
  );
}
