import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { drafts, family } from "@/data/mock-family";
import { EditorWaiting } from "@/features/memory-editor/editor-waiting";
import { EditMemory } from "@/features/memory-editor/memory-editor";

type Params = PageProps<"/memories/[id]/edit">["params"];

export function generateStaticParams() {
  return [...family.memories, ...drafts].map((memory) => ({ id: memory.id }));
}

const find = (id: string) => [...family.memories, ...drafts].find((memory) => memory.id === id);

/** A memory saved on the Add memory page, while there is no back end to keep it. */
const justSaved = (id: string) => id.startsWith("new-");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const memory = find((await params).id);
  return { title: memory ? `Edit: ${memory.title}` : "Edit memory" };
}

export default function EditMemoryPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EditorWaiting edit />}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: Params }) {
  const { id } = await params;
  const memory = find(id);
  if (!memory && !justSaved(id)) notFound();
  return <EditMemory id={id} memory={memory} />;
}
