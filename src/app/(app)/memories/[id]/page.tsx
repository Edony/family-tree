import type { Metadata } from "next";
import { cookies } from "next/headers";
import { forbidden, notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { allMemories, canSee, drafts, notSharedWithYou } from "@/data/mock-family";
import { WHO_COOKIE, whoFrom } from "@/data/signed-in";
import { AppPage } from "@/features/app-shell/app-page";
import { MemoryView } from "@/features/memory/memory-view";
import "@/features/memory/memory.css";

type Params = PageProps<"/memories/[id]">["params"];

export function generateStaticParams() {
  return [...allMemories, ...drafts, ...notSharedWithYou.map((id) => ({ id }))].map((memory) => ({
    id: memory.id,
  }));
}

const find = (id: string) => [...allMemories, ...drafts].find((memory) => memory.id === id);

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
  if (notSharedWithYou.includes(id)) forbidden();
  const memory = find(id);
  // Someone else's, not shared with the one signed in: the same answer as for any memory kept from them.
  // Whether a letter has opened depends on today, so it is asked on every visit.
  if (memory) await connection();
  if (memory && !canSee(memory, whoFrom((await cookies()).get(WHO_COOKIE)?.value))) forbidden();
  if (!memory && !justSaved(id)) notFound();
  return <MemoryView id={id} memory={memory} />;
}
