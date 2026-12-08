import type { Metadata } from "next";
import { Suspense } from "react";
import { TreeSkeleton } from "@/components/site/page-skeletons";
import { TreeConcepts } from "@/features/tree/tree-concepts";

export const metadata: Metadata = { title: "Family tree" };

export default function TreePage() {
  return (
    <Suspense fallback={<TreeSkeleton />}>
      <TreeConcepts />
    </Suspense>
  );
}
