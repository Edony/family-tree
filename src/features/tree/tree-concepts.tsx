"use client";

import { UserRoundPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar, ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";
import { currentPersonId, fullName, getPerson } from "@/data/mock-family";
import { AppPage } from "@/features/app-shell/app-page";
import { useShowEmpty } from "@/features/app-shell/show-empty";

/**
 * The three family trees from the concept, side by side behind the buttons 1, 2 and 3, so the client can choose one.
 * They are the concept's own pages for now, framed inside the app; the chosen one will be built into the app itself.
 */
export function TreeConcepts() {
  return useShowEmpty() ? <EmptyTree /> : <Concepts />;
}

function Concepts() {
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement>(null);
  // A window open inside the tree: the rest of the app is covered, blurred and can't be clicked.
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    function go(event: MessageEvent) {
      if (event.origin !== location.origin) return;
      if (event.data?.type === "tree-modal") setCovered(event.data.open === true);
      if (event.data?.type !== "tree-go") return;
      if (typeof event.data.href === "string" && event.data.href.startsWith("/")) router.push(event.data.href);
    }
    window.addEventListener("message", go);
    return () => window.removeEventListener("message", go);
  }, [router]);

  return (
    <>
      <iframe
        ref={frame}
        src={`/concepts-g/tree-embed.html?me=${currentPersonId}`}
        title="Family tree"
        className={cn(
          "block h-[calc(100dvh-9rem-1px-env(safe-area-inset-bottom))] w-full border-0 max-lg:-mb-44 lg:h-dvh",
          covered && "relative z-[45]",
        )}
      />
      {covered && (
        <div
          aria-hidden="true"
          onClick={() => frame.current?.contentWindow?.postMessage({ type: "tree-modal-close" }, location.origin)}
          className="fixed inset-0 z-40 bg-forest-deep/45 backdrop-blur-[3px]"
        />
      )}
    </>
  );
}

/** A family with only its first member: you at the root, and two empty places above for the people who came before. */
function EmptyTree() {
  const me = getPerson(currentPersonId);
  const place = "size-16 rounded-full border-2 border-dashed border-line-strong/60 bg-linen/60";
  return (
    <AppPage>
      <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">Family tree</h1>
      <div className="mt-8 grid justify-items-center gap-5 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-14 text-center">
        <div aria-hidden="true" className="grid justify-items-center">
          <div className="flex gap-10">
            <span className={place} />
            <span className={place} />
          </div>
          <span className="h-6 w-[6.5rem] border-x-2 border-b-2 border-dashed border-line-strong/60" />
          <span className="h-6 border-l-2 border-dashed border-line-strong/60" />
          {me && <Avatar name={fullName(me)} photo={me.photo} size="lg" decorative />}
        </div>
        <p className="font-display text-2xl text-ink">Your tree begins with you</p>
        <p className="max-w-[28em] text-lg text-pretty text-ink-soft">
          Add your parents, your children and the people closest to you, and the tree grows around you.
        </p>
        <ButtonLink href="/members" icon={<UserRoundPlus aria-hidden="true" />} className="max-sm:w-full">
          Add a relative
        </ButtonLink>
      </div>
    </AppPage>
  );
}
