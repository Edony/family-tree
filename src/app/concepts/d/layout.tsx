import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: { default: "Concept D · The Heirloom", template: "%s · Concept D" },
};

export default function ConceptDLayout({ children }: LayoutProps<"/concepts/d">) {
  return (
    <div
      className={`concept-d ${cormorant.variable} ${dmSans.variable} min-h-[calc(100svh-var(--proto-bar))] bg-d-cream font-d-sans text-[18px] leading-[1.65] text-d-ink sm:text-[19px]`}
    >
      {children}
    </div>
  );
}
