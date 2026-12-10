import type { Metadata } from "next";
import { cookies } from "next/headers";
import { forbidden, notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { givenToYou } from "@/data/mock-activity";
import { allMemories, canSee, getPerson } from "@/data/mock-family";
import { WHO_COOKIE, whoFrom } from "@/data/signed-in";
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
  const memory = allMemories.find((each) => each.id === id);
  const from = kept && getPerson(kept.from);
  if (!kept || !memory || !from) notFound();
  // Only the one it was left for opens it: anyone else learns nothing of what it says.
  const who = whoFrom((await cookies()).get(WHO_COOKIE)?.value);
  // Whether it has opened depends on today, so it is asked on every visit.
  await connection();
  const forThem = memory.reveal?.to === "family" || memory.reveal?.to.includes(who);
  if (!forThem || !canSee(memory, who)) forbidden();
  return <RevealScreen kept={kept} memory={memory} from={from} />;
}
