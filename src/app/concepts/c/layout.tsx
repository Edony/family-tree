import type { Metadata } from "next";
import { Outfit } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: { default: "Concept C · The Gallery", template: "%s · Concept C" },
};

export default function ConceptCLayout({ children }: LayoutProps<"/concepts/c">) {
  return (
    <div
      className={`concept-c ${outfit.variable} min-h-[calc(100svh-var(--proto-bar))] bg-c-bg font-c-sans text-[18px] leading-[1.65] text-c-ink sm:text-[19px]`}
    >
      {children}
    </div>
  );
}
