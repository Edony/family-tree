import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { family } from "@/data/mock-family";
import { AppPage } from "@/features/app-shell/app-page";
import { MemoryView } from "@/features/memory/memory-view";
import "@/features/memory/memory.css";

type Params = PageProps<"/memories/[id]">["params"];

export function generateStaticParams() {
  return family.memories.map((memory) => ({ id: memory.id }));
}

const find = (id: string) => family.memories.find((memory) => memory.id === id);

/** A memory saved on the Add memory page, while there is no back end to keep it. */
const justSaved = (id: string) => id.startsWith("new-");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  return { title: find(id)?.title ?? (justSaved(id) ? "Your new memory" : "Memory") };
}

export default function MemoryPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <AppPage>
          <Loading label="Opening the memory" />
        </AppPage>
      }
    >
      <Memory params={params} />
    </Suspense>
  );
}

async function Memory({ params }: { params: Params }) {
  const { id } = await params;
  const memory = find(id);
  if (!memory && !justSaved(id)) notFound();
  return <MemoryView id={id} memory={memory} />;
}
