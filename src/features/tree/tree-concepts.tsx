"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * The three family trees from the concept, side by side behind the buttons 1, 2 and 3, so the client can choose one.
 * They are the concept's own pages for now, framed inside the app; the chosen one will be built into the app itself.
 */
export function TreeConcepts() {
  const router = useRouter();

  useEffect(() => {
    function go(event: MessageEvent) {
      if (event.origin !== location.origin || event.data?.type !== "tree-go") return;
      if (typeof event.data.href === "string" && event.data.href.startsWith("/")) router.push(event.data.href);
    }
    window.addEventListener("message", go);
    return () => window.removeEventListener("message", go);
  }, [router]);

  return (
    <iframe
      src="/concepts-g/tree-embed.html"
      title="Family tree"
      className="block h-[calc(100dvh-9rem-1px-env(safe-area-inset-bottom))] w-full border-0 max-lg:-mb-44 lg:h-dvh"
    />
  );
}
