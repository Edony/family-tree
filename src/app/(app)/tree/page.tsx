import type { Metadata } from "next";
import { TreeConcepts } from "@/features/tree/tree-concepts";

export const metadata: Metadata = { title: "Family tree" };

export default function TreePage() {
  return <TreeConcepts />;
}
