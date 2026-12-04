import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorWaiting } from "@/features/memory-editor/editor-waiting";
import { MemoryEditor } from "@/features/memory-editor/memory-editor";

export const metadata: Metadata = { title: "Add memory" };

export default function AddMemoryPage() {
  return (
    <Suspense fallback={<EditorWaiting />}>
      <MemoryEditor />
    </Suspense>
  );
}
