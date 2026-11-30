import { Suspense } from "react";
import { ConceptSwitcher } from "@/components/ConceptSwitcher";

/** Wraps every concept page with the fixed review bar and leaves room for it. */
export default function ConceptsLayout({ children }: LayoutProps<"/concepts">) {
  return (
    <>
      <Suspense fallback={<div className="fixed inset-x-0 top-0 z-[100] h-[var(--proto-bar)] bg-neutral-950" />}>
        <ConceptSwitcher />
      </Suspense>
      <div className="pt-[var(--proto-bar)]">{children}</div>
    </>
  );
}
