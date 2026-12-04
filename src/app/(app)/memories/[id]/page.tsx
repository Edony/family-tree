import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { family } from "@/data/mock-family";
import { ComingSoon } from "@/features/app-shell/app-page";

export function generateStaticParams() {
  return family.memories.map((memory) => ({ id: memory.id }));
}

function find(id: string) {
  return family.memories.find((memory) => memory.id === id);
}

export async function generateMetadata({ params }: PageProps<"/memories/[id]">): Promise<Metadata> {
  return { title: find((await params).id)?.title ?? "Memory" };
}

export default async function MemoryPage({ params }: PageProps<"/memories/[id]">) {
  const memory = find((await params).id);
  if (!memory) notFound();
  return (
    <ComingSoon
      title={memory.title}
      text="The page of this memory, with its photo and its story, is the next thing to be built."
    />
  );
}
