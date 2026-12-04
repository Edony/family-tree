import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { givenToYou } from "@/data/mock-activity";
import { family, getPerson } from "@/data/mock-family";
import { RevealScreen } from "@/features/reveal/reveal-screen";

type Params = PageProps<"/reveal/[id]">["params"];

export const metadata: Metadata = { title: "A memory for you" };

export function generateStaticParams() {
  return givenToYou.map((kept) => ({ id: kept.id }));
}

/**
 * The opening screen of a memory left for this member. It stands outside the app's shell, so nothing else
 * is on the screen: no menus and no bars.
 */
export default function RevealPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-ivory" />}>
      <Reveal params={params} />
    </Suspense>
  );
}

async function Reveal({ params }: { params: Params }) {
  const { id } = await params;
  const kept = givenToYou.find((given) => given.id === id);
  const memory = family.memories.find((each) => each.id === id);
  const from = kept && getPerson(kept.from);
  if (!kept || !memory || !from) notFound();
  return <RevealScreen kept={kept} memory={memory} from={from} />;
}
