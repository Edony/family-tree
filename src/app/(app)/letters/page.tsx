import type { Metadata } from "next";
import { LettersPage } from "@/features/letters/letters-page";

export const metadata: Metadata = { title: "Letters for you" };

export default function Page() {
  return <LettersPage />;
}
