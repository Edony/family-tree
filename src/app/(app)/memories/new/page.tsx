import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon } from "@/features/app-shell/app-page";
import { AskedTitle } from "@/features/app-shell/asked-title";

export const metadata: Metadata = { title: "Add memory" };

export default function AddMemoryPage() {
  return (
    <ComingSoon title="Add a memory" text="A photo, a story or a letter, for the family to keep.">
      <Suspense>
        <AskedTitle />
      </Suspense>
    </ComingSoon>
  );
}
