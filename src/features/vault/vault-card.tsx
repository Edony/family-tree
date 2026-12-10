"use client";

import { Ellipsis, Eye, Feather, Hourglass, Lock, Mail, PencilLine, Play, Trash2, Undo2, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge, Button, Modal, menuPanel, menuRow, useToast } from "@/components/ui";
import { getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { deleteMemory } from "@/features/memory-editor/editor-state";
import { forgetMemory, keepMemory } from "@/features/memory/saved-memories";
import { forgetDraft, markDeleted } from "./vault-store";
import { fromVault } from "./back-to-vault";
import { isWaiting } from "./vault-data";
import { aMoment } from "@/lib/a-moment";

/** While there is no back end: waits like a change would. */

/** Photos from before 1990 keep the warmth of an old print. */
const OLD = 1990;

function namesOf(to: "family" | string[]): string {
  if (to === "family") return "the whole family";
  const names = to.map((id) => getPerson(id)?.firstName).filter(Boolean) as string[];
  return names.length < 2 ? (names[0] ?? "them") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Who can see it, always shown: a word with an icon, never only a colour. */
function PrivacyBadge({ memory, draft, today }: { memory: Memory; draft?: boolean; today: string }) {
  const { privacy, reveal } = memory;
  const [Icon, words, tone] = draft
    ? [PencilLine, "Draft", "neutral" as const]
    : privacy === "me"
      ? [Lock, "Only me", "gold" as const]
      : privacy === "after-passing"
        ? [Hourglass, "After I’m gone", "gold" as const]
        : privacy === "on-date" && reveal?.opensOn
          ? isWaiting(memory, today)
            ? [Mail, `Opens ${formatDate(reveal.opensOn)}`, "gold" as const]
            : [Mail, `Opened ${formatDate(reveal.opensOn)}`, "sage" as const]
          : [Users, "The family", "sage" as const];
  return (
    <Badge tone={tone} icon={<Icon aria-hidden="true" strokeWidth={1.75} />}>
      <span className="sr-only">Who can see it: </span>
      {words}
    </Badge>
  );
}

/** The top of the card: the photo, the first moment of the film, or the first words on a sheet of paper. */
function Cover({ memory }: { memory: Memory }) {
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  return (
    <span className="relative block aspect-[16/10] overflow-hidden rounded-t-xl bg-linen xl:aspect-[4/3]">
      {memory.photo ? (
        <Image
          src={memory.photo.src}
          alt=""
          fill
          sizes="(min-width: 1280px) 340px, (min-width: 640px) 45vw, 100vw"
          unoptimized={memory.photo.src.startsWith("blob:")}
          className={cn(
            "object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            memory.photo.height > memory.photo.width && "object-[50%_25%]",
            old && "contrast-95 sepia-35",
          )}
        />
      ) : memory.video ? (
        <>
          <video
            src={`${memory.video.src}#t=0.5`}
            preload="metadata"
            muted
            playsInline
            aria-hidden="true"
            className="size-full object-cover"
          />
          <span className="absolute inset-0 grid place-items-center bg-forest-deep/10">
            <span className="grid size-14 place-items-center rounded-full bg-paper/90 text-forest shadow-sm">
              <Play aria-hidden="true" className="ml-1 size-6" fill="currentColor" />
            </span>
          </span>
        </>
      ) : (
        <span className="paper-grain flex size-full flex-col justify-center gap-3 bg-ivory px-5 xl:px-7">
          <Feather aria-hidden="true" className="size-6 shrink-0 text-gold" strokeWidth={1.5} />
          <span className="line-clamp-3 font-display text-xl leading-snug text-ink-soft italic">{memory.text}</span>
        </span>
      )}
    </span>
  );
}

const menuItem = cn(menuRow, "[&_svg]:size-5 [&_svg]:text-walnut");

/** One memory in the vault, as a card: what it is, who can see it, and what can be done with it. */
export function VaultCard({
  memory,
  draft,
  today,
  back,
}: {
  memory: Memory;
  draft?: boolean;
  today: string;
  /** The view of the vault it is shown in, to come back to */
  back: string;
}) {
  const waiting = !draft && isWaiting(memory, today);
  const opens = `/memories/${memory.id}${draft ? "/edit" : ""}?${fromVault(back)}`;
  const { reveal } = memory;
  return (
    <article className="group relative flex h-full flex-col rounded-xl has-[[aria-expanded=true]]:z-30 bg-paper shadow-[0_1px_2px_rgb(28_36_32/0.06),0_12px_28px_-20px_rgb(28_36_32/0.45)] ring-1 ring-line transition duration-300 hover:-translate-y-0.5 hover:shadow-over motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Cover memory={memory} />
      <div className="flex flex-1 flex-col gap-0.5 px-4 pt-3 pb-4 xl:gap-1 xl:px-5 xl:pt-4 xl:pb-5">
        {/* The whole card opens it; the options sit above. */}
        <Link
          href={opens}
          className="line-clamp-2 rounded-sm font-display text-xl leading-snug xl:text-[1.375rem] text-ink after:absolute after:inset-0 after:rounded-xl group-hover:text-forest"
        >
          {memory.title}
        </Link>
        <p className="text-[0.9375rem] text-ink-soft lining-nums xl:text-base">
          {draft ? `Last changed on ${formatDate(memory.addedOn)}` : formatWhen(memory.eventDate, memory.dateKnown)}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 xl:pt-4">
          <PrivacyBadge memory={memory} draft={draft} today={today} />
          {waiting && reveal && (
            <span className="text-ink-soft">
              For <span className="text-ink">{namesOf(reveal.to)}</span>
            </span>
          )}
        </div>
      </div>
      <Options memory={memory} draft={draft} waiting={waiting} back={back} />
    </article>
  );
}

function Options({
  memory,
  draft,
  waiting,
  back,
}: {
  memory: Memory;
  draft?: boolean;
  waiting: boolean;
  back: string;
}) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState<"delete" | "cancel" | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function ask(what: "delete" | "cancel") {
    setOpen(false);
    setAsking(what);
  }

  async function remove() {
    setBusy(true);
    await deleteMemory();
    forgetMemory(memory.id);
    forgetDraft(memory.id);
    markDeleted(memory.id);
    setBusy(false);
    setAsking(null);
    toast({ tone: "success", message: draft ? "The draft was deleted." : "The memory was deleted." });
  }

  async function cancelReveal() {
    setBusy(true);
    await aMoment();
    keepMemory({ ...memory, privacy: "me", reveal: undefined });
    setBusy(false);
    setAsking(null);
    toast({ tone: "success", message: "The reveal is cancelled. The memory is kept, for you only." });
  }

  const edit = `/memories/${memory.id}/edit?${fromVault(back)}`;
  const whom = memory.reveal ? namesOf(memory.reveal.to) : "";
  const opensOn = memory.reveal?.opensOn;
  const when = opensOn ? `on ${formatDate(opensOn)}` : "after you are gone";

  return (
    <div ref={root} className={cn("absolute top-3 right-3", open ? "z-30" : "z-10")}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((now) => !now)}
        className="grid size-12 cursor-pointer place-items-center rounded-full bg-paper/95 text-ink shadow-[0_2px_8px_rgb(28_36_32/0.2)] ring-1 ring-line transition-colors hover:bg-paper hover:text-forest aria-expanded:bg-paper aria-expanded:text-forest [&_svg]:size-6"
      >
        <Ellipsis aria-hidden="true" />
        <span className="sr-only">Options for {memory.title}</span>
      </button>
      {open && (
        <ul className={cn(menuPanel, "top-full right-0 w-64")}>
          <li>
            <Link href={edit} className={menuItem}>
              <PencilLine aria-hidden="true" />
              {draft ? "Continue writing" : "Edit"}
            </Link>
          </li>
          {!draft && (
            <li>
              <Link href={`${edit}#editor-who`} className={menuItem}>
                <Eye aria-hidden="true" />
                Change who sees it
              </Link>
            </li>
          )}
          {waiting && (
            <li>
              <button type="button" onClick={() => ask("cancel")} className={menuItem}>
                <Undo2 aria-hidden="true" />
                Cancel the reveal
              </button>
            </li>
          )}
          <li>
            <button
              type="button"
              onClick={() => ask("delete")}
              className={cn(menuItem, "text-danger hover:bg-danger-soft [&_svg]:text-danger")}
            >
              <Trash2 aria-hidden="true" />
              {draft ? "Delete draft" : "Delete"}
            </button>
          </li>
        </ul>
      )}

      <Modal
        open={asking === "delete"}
        onClose={() => setAsking(null)}
        title={`Delete “${memory.title}”?`}
        description={
          draft
            ? "The draft and everything in it will be gone. This cannot be undone."
            : memory.privacy === "family" || (memory.privacy === "on-date" && !waiting)
              ? "It will be taken away for everyone in the family, with its photos, its story and what the family wrote under it. This cannot be undone."
              : "It will be gone, with its photos and its story, and nobody will receive it. This cannot be undone."
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(null)}>
              Keep it
            </Button>
            <Button variant="danger" loading={busy} onClick={remove}>
              {draft ? "Delete draft" : "Delete memory"}
            </Button>
          </>
        }
      />
      <Modal
        open={asking === "cancel"}
        onClose={() => setAsking(null)}
        title="Cancel the reveal?"
        description={`“${memory.title}” will not be given to ${whom} ${when}. It stays here in your vault, for you only, and you can choose a new day whenever you wish.`}
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(null)}>
              Keep the reveal
            </Button>
            <Button loading={busy} onClick={cancelReveal}>
              Cancel the reveal
            </Button>
          </>
        }
      />
    </div>
  );
}
