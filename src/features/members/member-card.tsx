"use client";

import { Ellipsis, Flower2, MessageCircleQuestion, UserRound, UserRoundCheck, UserRoundMinus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge, boxHover, Button, Modal, menuPanel, menuRow, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { yearOf } from "@/lib/dates";
import { type Relative } from "./members-data";
import { removePerson } from "./members-store";
import { aMoment } from "@/lib/a-moment";
import type { Person } from "@/data/types";
import { AskDialog, useAskable } from "@/features/dashboard/ask-someone";

const statusLook = {
  member: { Icon: UserRoundCheck, words: "Member", tone: "sage" },
  profile: { Icon: UserRound, words: "Profile", tone: "neutral" },
  remembered: { Icon: Flower2, words: "In loving memory", tone: "gold" },
} as const;

/** Always a word with an icon, never only a colour. */
export function StatusBadge({ status }: { status: Relative["status"] }) {
  const { Icon, words, tone } = statusLook[status];
  return (
    <Badge
      tone={tone}
      icon={<Icon aria-hidden="true" strokeWidth={1.75} />}
      className="max-sm:gap-1.5 max-sm:px-2.5 max-sm:whitespace-normal"
    >
      {words}
    </Badge>
  );
}

/** "1946 – 2026", or as much of it as the family knows. */
function lifeYears(person: Relative): string {
  const born = person.birthDate ? String(yearOf(person.birthDate)) : "";
  const died = person.deathDate ? String(yearOf(person.deathDate)) : "";
  return born || died ? `${born || "?"} – ${died || "?"}` : "";
}

/** The portrait, softly rounded, for a person who is the subject. Initials when there is no photo. */
function Portrait({ person }: { person: Relative }) {
  const remembered = person.status === "remembered";
  return (
    <span
      className={cn(
        // In pixels on a phone, so bigger words get the room and not the photo.
        "relative grid h-[86px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-portrait bg-sage-light shadow-soft ring-1 ring-gold/30",
        "sm:h-40 sm:w-32",
        remembered && "ring-2 ring-gold/60",
      )}
    >
      {person.photo ? (
        <Image
          src={person.photo}
          alt=""
          fill
          sizes="(min-width: 640px) 256px, 160px"
          unoptimized={!person.photo.startsWith("/")}
          className={cn("object-cover object-[50%_25%]", remembered && "sepia-30")}
        />
      ) : (
        <span aria-hidden="true" className="font-display text-2xl text-forest sm:text-4xl">
          {person.firstName[0]}
          {person.lastName[0]}
        </span>
      )}
    </span>
  );
}

/** One face on the family's wall: who they are to you, and whether they are a member, a profile or remembered. */
export function MemberCard({ person, founderView }: { person: Relative; founderView: boolean }) {
  const name = `${person.firstName} ${person.lastName}`;
  const years = person.status === "remembered" ? lifeYears(person) : "";
  const askable = useAskable().find((one) => one.id === person.id);
  const removable = founderView && !person.you;
  const inside = (
    <>
      <Portrait person={person} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-2.5 sm:mt-4 sm:items-center sm:self-stretch">
        {/* On a phone, room beside the name for the "…" above it. */}
        <span className="grid gap-0.5 max-sm:pr-10">
          <span className="font-display text-[1.375rem] leading-snug wrap-anywhere text-ink group-hover:text-forest">
            {name}
            {person.you && <span className="sr-only"> (you)</span>}
          </span>
          <span className="text-ink-soft">
            {person.relationship}
            {person.founder && " · Family founder"}
          </span>
          {years && <span className="text-walnut lining-nums">{years}</span>}
        </span>
        <span className="sm:mt-auto sm:pt-1.5">
          <StatusBadge status={person.status} />
        </span>
      </span>
    </>
  );
  // A row on a phone, the portrait beside the name; a portrait above the name from a tablet up.
  const card =
    "flex h-full items-center gap-4 p-4 text-left sm:flex-col sm:gap-0 sm:px-4 sm:pt-6 sm:pb-5 sm:text-center";
  return (
    <li
      className={cn(
        "group relative rounded-xl bg-paper shadow-soft ring-1 ring-line has-[[aria-expanded=true]]:z-30",
        boxHover,
      )}
    >
      <Link href={`/members/${person.id}?from=members`} className={cn(card, "rounded-xl")}>
        {inside}
      </Link>
      {(removable || askable) && <CardMenu person={person} name={name} removable={removable} askable={askable} />}
    </li>
  );
}

/** Behind "…" on a card: asking them a question, and for the Founder, taking them off the family. */
function CardMenu({
  person,
  name,
  removable,
  askable,
}: {
  person: Relative;
  name: string;
  removable: boolean;
  /** Set when they can be asked a question */
  askable?: Person;
}) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  // Undefined until the first time, so a closed form isn't drawn on every card.
  const [question, setQuestion] = useState<boolean>();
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

  async function remove() {
    setBusy(true);
    await aMoment();
    removePerson(person.id);
    setBusy(false);
    setAsking(false);
    toast({ tone: "success", message: `${person.firstName} was removed from the family.` });
  }

  const what =
    person.status === "member"
      ? `${person.firstName} will no longer be able to open the family’s space. The memories they added stay with the family.`
      : person.status === "remembered"
        ? `${person.firstName}’s place on the family tree and their remembrance profile will be taken away. The memories about them stay.`
        : `${person.firstName}’s profile and their place on the family tree will be taken away. The memories about them stay.`;

  return (
    <div ref={root} className="absolute top-3 right-3 sm:top-1.5 sm:right-1.5">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((now) => !now)}
        className="group/dots grid size-12 cursor-pointer place-items-center rounded-full text-walnut transition-colors hover:text-forest"
      >
        {/* The circle is drawn smaller than what can be tapped, so it stays clear of the photo. */}
        <span className="grid size-9 place-items-center rounded-full transition-colors group-hover/dots:bg-linen group-aria-expanded/dots:bg-linen">
          <Ellipsis aria-hidden="true" className="size-6" />
        </span>
        <span className="sr-only">Options for {name}</span>
      </button>
      {open && (
        <div className={cn(menuPanel, "top-full right-0 w-72")}>
          {askable && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setQuestion(true);
              }}
              className={cn(menuRow, "[&_svg]:size-5")}
            >
              <MessageCircleQuestion aria-hidden="true" />
              Ask {person.firstName} a question
            </button>
          )}
          {removable && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setAsking(true);
              }}
              className={cn(menuRow, "text-danger [&_svg]:size-5")}
            >
              <UserRoundMinus aria-hidden="true" />
              Remove from the family
            </button>
          )}
        </div>
      )}
      {askable && question !== undefined && (
        <AskDialog open={question} onClose={() => setQuestion(false)} to={askable} />
      )}
      <Modal
        open={asking}
        onClose={() => !busy && setAsking(false)}
        title={`Remove ${name}?`}
        description={what}
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(false)} disabled={busy}>
              Keep {person.firstName}
            </Button>
            <Button variant="danger" onClick={remove} loading={busy}>
              Remove
            </Button>
          </>
        }
      />
    </div>
  );
}
