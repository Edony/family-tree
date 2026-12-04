import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPerson } from "@/data/mock-family";
import { waitingForYou } from "@/data/mock-activity";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "A memory for you" };

export function generateStaticParams() {
  return waitingForYou ? [{ id: waitingForYou.id }] : [];
}

export default async function RevealPage({ params }: PageProps<"/reveal/[id]">) {
  const { id } = await params;
  if (id !== waitingForYou?.id) notFound();
  const from = getPerson(waitingForYou.from)!;
  return (
    <ComingSoon
      title={`A memory from ${from.firstName}`}
      text="The opening screen, where the memory is revealed, is the next thing to be built."
    />
  );
}
