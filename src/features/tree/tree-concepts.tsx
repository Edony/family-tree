"use client";

import { UserRoundPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar, ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";
import { currentPersonId, fullName, getPerson } from "@/data/mock-family";
import { AppPage } from "@/features/app-shell/app-page";
import { useShowEmpty } from "@/features/app-shell/show-empty";
import { AddRelativeDialog, type Joinable } from "@/features/members/add-relative-dialog";
import { relativesOf } from "@/features/members/members-data";
import { useMembersStore } from "@/features/members/members-store";

type Kind = "child" | "partner" | "parent" | "sibling";

/**
 * The family tree as the client chose it: the concept's Generations view, the oldest at the top and each generation a
 * row. It is the concept's own page, framed inside the app.
 */
export function TreeConcepts() {
  return useShowEmpty() ? <EmptyTree /> : <Concepts />;
}

function Concepts() {
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement>(null);
  // A window open inside the tree: the rest of the app is covered, blurred and can't be clicked.
  const [covered, setCovered] = useState(false);
  // A person's card open as a sheet on a phone: the app's page stays still behind it, until it closes or Tree is left.
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    if (!sheet) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [sheet]);
  // "Add a relative" on the tree opens the app's form, joined to the person chosen there.
  const [adding, setAdding] = useState<{ of: string; kind: Kind; people: Joinable[]; open: boolean } | null>(null);
  const { added, removed, edits } = useMembersStore();

  useEffect(() => {
    function go(event: MessageEvent) {
      if (event.origin !== location.origin) return;
      if (event.data?.type === "tree-modal") setCovered(event.data.open === true);
      if (event.data?.type === "tree-sheet") setSheet(event.data.open === true);
      if (event.data?.type === "tree-add") {
        const { of, rel, people } = event.data as { of: string; rel: Kind; people: { id: string; name: string }[] };
        setAdding({ of, kind: rel, people, open: true });
      }
      if (event.data?.type !== "tree-go") return;
      if (typeof event.data.href === "string" && event.data.href.startsWith("/")) router.push(event.data.href);
    }
    window.addEventListener("message", go);
    return () => window.removeEventListener("message", go);
  }, [router]);

  return (
    <>
      {/* The tree draws its own heading; this one is the page's, for screen readers. */}
      <h1 className="sr-only">Family tree</h1>
      <iframe
        ref={frame}
        src={`/concepts-g/tree-embed.html?me=${currentPersonId}`}
        title="Family tree"
        className={cn(
          "block h-[calc(100dvh-9rem-1px-env(safe-area-inset-bottom))] w-full border-0 max-lg:-mb-[calc(3.25rem+env(safe-area-inset-bottom))] lg:h-dvh",
          covered && "relative z-[45]",
        )}
      />
      {adding && (
        <AddRelativeDialog
          // Closed and opened again at the same place, it still has what was written.
          key={`${adding.of}-${adding.kind}`}
          open={adding.open}
          of={adding.of}
          kind={adding.kind}
          // The tree knows more of the family than the list; each keeps the row the app gives them.
          people={adding.people.map((person) => ({
            ...person,
            generation: relativesOf(added, removed, edits).find((each) => each.id === person.id)?.generation,
          }))}
          onClose={() => setAdding((now) => now && { ...now, open: false })}
          onAdded={(id) => frame.current?.contentWindow?.postMessage({ type: "tree-refresh", id }, location.origin)}
        />
      )}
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
  const place = "size-11 rounded-full border-2 border-dashed border-line-strong/60 bg-linen/60";
  return (
    <AppPage>
      <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">Family tree</h1>
      <div className="mt-8 grid justify-items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-10 text-center">
        <div aria-hidden="true" className="grid justify-items-center">
          <div className="flex gap-7">
            <span className={place} />
            <span className={place} />
          </div>
          <span className="h-4 w-[4.5rem] border-x-2 border-b-2 border-dashed border-line-strong/60" />
          <span className="h-4 border-l-2 border-dashed border-line-strong/60" />
          {me && <Avatar name={fullName(me)} photo={me.photo} size="md" decorative />}
        </div>
        <p className="font-display text-xl text-ink">Your tree begins with you</p>
        <p className="max-w-[28em] text-pretty text-ink-soft">
          Add your parents, your children and the people closest to you, and the tree grows around you.
        </p>
        <ButtonLink href="/members" icon={<UserRoundPlus aria-hidden="true" />} className="max-sm:w-full">
          Add a relative
        </ButtonLink>
      </div>
    </AppPage>
  );
}
