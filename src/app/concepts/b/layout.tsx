import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: { default: "Concept B · The Living Room", template: "%s · Concept B" },
};

export default function ConceptBLayout({ children }: LayoutProps<"/concepts/b">) {
  return (
    <div
      className={`concept-b ${jakarta.variable} min-h-[calc(100svh-var(--proto-bar))] bg-b-bg font-b-sans text-[17px] leading-[1.65] text-b-ink sm:text-[18px]`}
    >
      {children}
    </div>
  );
}
