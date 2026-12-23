"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import {
  CalendarClock,
  CheckCheck,
  Clock,
  Ellipsis,
  Hourglass,
  Lock,
  MailOpen,
  PencilLine,
  PenLine,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Avatar,
  boxHover,
  Button,
  ButtonLink,
  DateInput,
  Loading,
  Modal,
  Pager,
  menuPanel,
  menuRow,
  Tabs,
  usePages,
  useToast,
} from "@/components/ui";
import { currentPersonId, fullName, getPerson } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { AppPage } from "@/features/app-shell/app-page";
import { useShowEmpty } from "@/features/app-shell/show-empty";
import { useVault } from "@/features/vault/vault-data";
import { removeMemory } from "@/features/vault/vault-store";
import { keepMemory } from "@/features/memory/saved-memories";
import { deleteMemory } from "@/features/memory-editor/editor-state";
import type { Memory } from "@/data/types";
import { openHref, useLetters, type Letter } from "./letters";
import { StatusMenu } from "./status-menu";

/** The Add memory page, set up as a letter: sealed, for the people chosen, opened on a day. */
const WRITE_LETTER = "/memories/new?letter=1";

/**
 * Letters for you: everything the family has left for this member, kept in one quiet place.
 * Waiting ones open on their own screen; ones still to come show the day they open; opened ones can be read again.
 */
export function LettersPage() {
  return (
    <AppPage>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">Letters for you</h1>
        <ButtonLink href={WRITE_LETTER} icon={<PenLine aria-hidden="true" />} className="max-sm:w-full">
          Write a letter
        </ButtonLink>
      </div>
      <Suspense fallback={<Loading label="Finding your letters" />}>
        <LetterTabs />
      </Suspense>
    </AppPage>
  );
}

/** For you, and Written by you with how many there are. */
function LetterTabs() {
  const { memories } = useVault();
  return (
    <Tabs
      label="Letters"
      className="mt-8"
      even
      tabs={[
        { id: "for-you", label: "For you", content: <Piles /> },
        { id: "written", label: "Written by you", count: memories.filter(written).length, content: <Written /> },
      ]}
    />
  );
}

/**
 * The letters still to come as small envelopes side by side, a row of four, and the latest five opened ones;
 * the rest of each behind "See all", the opened ones then ten at a time.
 */
function Piles() {
  const letters = useLetters();
  const piles = useShowEmpty() ? { waiting: [], coming: [], opened: [] } : letters;
  const [show, setShow] = useState("all");
  const [allComing, setAllComing] = useState(false);
  const [allOpened, setAllOpened] = useState(false);
  const { shown, pager } = usePages(piles.opened, 10, "opened");
  // Shown on its own, a pile is shown whole, the opened ones ten at a time.
  const wholeComing = allComing || show === "coming";
  const wholeOpened = allOpened || show === "opened";
  const waiting = show === "all" || show === "waiting" ? piles.waiting : [];
  const coming = show !== "all" && show !== "coming" ? [] : wholeComing ? piles.coming : piles.coming.slice(0, 4);
  const opened = show !== "all" && show !== "opened" ? [] : wholeOpened ? shown : piles.opened.slice(0, 5);
  if (!piles.waiting.length && !piles.coming.length && !piles.opened.length) {
    return (
      <div className="mt-8 grid justify-items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-10 text-center">
        <Envelope kind="coming" className="w-20! sm:w-24!" />
        <p className="font-display text-xl text-ink">No letters yet</p>
        <p className="max-w-[28em] text-pretty text-ink-soft">
          When someone in the family leaves a letter for you, it is kept here safely until its day.
        </p>
      </div>
    );
  }
  return (
    <div className="relative mt-8">
      <StatusMenu
        value={show}
        onChange={setShow}
        statuses={[
          { value: "waiting", label: "Waiting for you", count: piles.waiting.length },
          { value: "coming", label: "Still to come", count: piles.coming.length },
          { value: "opened", label: "Opened", count: piles.opened.length },
        ]}
      />
      <div className="grid gap-16">
        {waiting.length > 0 && (
          <Pile title="Waiting for you">
            {waiting.map((letter) => (
              <li key={letter.id}>
                <Waiting letter={letter} />
              </li>
            ))}
          </Pile>
        )}
        {coming.length > 0 && (
          <section aria-labelledby="pile-coming">
            <h2 id="pile-coming" className="text-[1.75rem] text-ink">
              Still to come
            </h2>
            <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {coming.map((letter) => (
                <li key={letter.id}>
                  <Coming letter={letter} />
                </li>
              ))}
            </ul>
            {piles.coming.length > 4 && show === "all" && (
              <SeeAll
                all={allComing}
                words={`See all ${piles.coming.length} letters still to come`}
                toggle={() => setAllComing(!allComing)}
              />
            )}
          </section>
        )}
        {opened.length > 0 && (
          <section aria-labelledby="pile-opened">
            <h2 id="pile-opened" className="text-[1.75rem] text-ink">
              Opened
            </h2>
            <ul className="mt-5 grid divide-y divide-line border-y border-line">
              {opened.map((letter) => (
                <li key={letter.id}>
                  <Opened letter={letter} />
                </li>
              ))}
            </ul>
            {wholeOpened && <Pager {...pager} bare />}
            {piles.opened.length > 5 && show === "all" && (
              <SeeAll
                all={allOpened}
                words={`See all ${piles.opened.length} opened letters`}
                toggle={() => setAllOpened(!allOpened)}
              />
            )}
          </section>
        )}
      </div>
    </div>
  );
}

/** "See all …" under a pile, and "Show fewer" once it is open. */
function SeeAll({ all, words, toggle }: { all: boolean; words: string; toggle: () => void }) {
  return (
    <button
      type="button"
      onClick={toggle}
      className="mt-4 inline-flex min-h-tap cursor-pointer items-center gap-2 font-medium text-forest underline decoration-gold underline-offset-6 hover:decoration-forest"
    >
      {all ? "Show fewer" : words}
    </button>
  );
}

function Pile({ title, children }: { title: string; children: ReactNode }) {
  const id = `pile-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-[1.75rem] text-ink">
        {title}
      </h2>
      <ul className="mt-5 grid gap-4">{children}</ul>
    </section>
  );
}

/* One letter is one slim row: the envelope, who it is from, and, when it is time, the button to open it. */
const row =
  "group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 rounded-sm p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:p-5";
const openIt =
  "col-span-2 inline-flex min-h-tap items-center justify-center rounded-full px-8 font-medium transition-colors sm:col-span-1";

/** Who it is from, a line about when, and the words they wrote on the outside, in their hand. */
function About({ letter, line }: { letter: Letter; line: string }) {
  const { by } = letter;
  return (
    <span className="grid min-w-0 gap-0.5">
      <span className="flex items-center gap-2.5">
        <Avatar
          name={fullName(by)}
          photo={by.photo}
          size="xs"
          decorative
          className={cn(letter.afterPassing && "grayscale")}
        />
        <span className="font-display text-xl leading-tight text-ink group-hover:text-forest sm:text-2xl">
          From {by.firstName}
        </span>
      </span>
      <span className="text-ink-soft lining-nums">{line}</span>
      {letter.note && <span className="mt-1 font-hand text-lg leading-snug text-walnut">{letter.note}</span>}
    </span>
  );
}

/**
 * A real envelope, photographed: worn paper with its postmarks, and the reader's name on it in ink.
 * One still to come is paler; one left for after a passing is a little browned, like an old letter kept in a drawer.
 */
function Envelope({
  kind = "waiting",
  to = getPerson(currentPersonId)?.firstName,
  className,
}: {
  kind?: "waiting" | "coming" | "passed";
  /** The name written on it: the reader's own, or who a letter written here is for */
  to?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block aspect-[93/66] w-24 shrink-0 overflow-hidden rounded-[2px] shadow-[0_1px_2px_rgb(60_40_20/0.15),0_8px_16px_-10px_rgb(60_40_20/0.5)] sm:w-36",
        kind === "coming" && "opacity-70 grayscale",
        kind === "passed" && "sepia-[.15]",
        className,
      )}
    >
      <span className="absolute -top-[27.3%] -left-[18.8%] h-[155.2%] w-[137.6%]">
        <Image
          src="/photos/envelope-stamp.jpg"
          alt=""
          fill
          sizes="(min-width: 640px) 200px, 140px"
          className="object-cover"
        />
      </span>
      {to && (
        <span className="absolute top-[36%] left-[30%] -rotate-[4deg] font-hand text-[0.95rem] text-[#33456B] sm:text-[1.35rem]">
          {to}
        </span>
      )}
    </span>
  );
}

function Waiting({ letter }: { letter: Letter }) {
  const { by } = letter;
  const passed = letter.afterPassing;
  return (
    <Link
      href={openHref(letter)}
      className={cn(row, boxHover, passed ? "bg-[#EEEAE2] ring-1 ring-line" : "bg-paper shadow-soft ring-1 ring-line")}
    >
      <Envelope kind={passed ? "passed" : "waiting"} />
      <About
        letter={letter}
        line={
          passed
            ? `${by.birthDate.slice(0, 4)} – ${by.deathDate?.slice(0, 4) ?? ""}`
            : `Written on ${formatDate(letter.memory.addedOn)}`
        }
      />
      <span
        className={cn(
          openIt,
          passed
            ? "border-2 border-line-strong bg-paper text-forest group-hover:border-forest"
            : "bg-forest text-on-forest group-hover:bg-forest-deep",
        )}
      >
        Open it
      </span>
    </Link>
  );
}

/** A letter still to come as a small card: the envelope on top, who it is from and the day it opens below. */
function Coming({ letter }: { letter: Letter }) {
  return (
    <div className="grid h-full content-start gap-3 rounded-sm bg-paper/60 p-3 ring-1 ring-line">
      <Envelope kind="coming" className="w-full!" />
      <span className="grid gap-0.5">
        <span className="font-display text-xl leading-tight text-ink">From {letter.by.firstName}</span>
        <span className="text-sm text-ink-soft lining-nums">Opens {formatDate(letter.opensOn)}</span>
      </span>
    </div>
  );
}

function Opened({ letter }: { letter: Letter }) {
  const { by, memory } = letter;
  return (
    <Link
      href={`/memories/${letter.id}`}
      className="flex min-h-tap items-center gap-4 py-4 transition-colors hover:bg-linen/60 sm:px-2"
    >
      <Avatar
        name={fullName(by)}
        photo={by.photo}
        size="md"
        decorative
        className={letter.afterPassing ? "grayscale" : undefined}
      />
      <span className="grid min-w-0">
        <span className="font-display text-xl leading-snug text-ink">{memory.title}</span>
        <span className="text-ink-soft lining-nums">
          From {by.firstName}, written on {formatDate(memory.addedOn)}
        </span>
      </span>
    </Link>
  );
}

/** Who a letter is for, in words: "the family", "Lucy", "Lucy and Oliver". */
function namesOf(memory: Memory): string[] {
  const to = memory.reveal?.to;
  if (!to || to === "family") return [];
  return to.map((id) => getPerson(id)?.firstName).filter((name): name is string => !!name);
}

/**
 * The letters this member has written for others, to manage: still sealed, the nearest day first; already opened,
 * with who has read them; and those left for after they are gone.
 */
function Written() {
  const { today, memories } = useVault();
  const [show, setShow] = useState("all");
  const letters = memories.filter(written);
  if (!letters.length) {
    return (
      <div className="mt-8 grid justify-items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-10 text-center">
        <p className="font-display text-xl text-ink">You haven’t written a letter yet</p>
        <p className="max-w-[28em] text-pretty text-ink-soft">
          Write to someone in the family, and choose the day it opens. It waits here, sealed, until then.
        </p>
        <ButtonLink href={WRITE_LETTER} icon={<PenLine aria-hidden="true" />}>
          Write a letter
        </ButtonLink>
      </div>
    );
  }
  const opensOn = (memory: Memory) => memory.reveal?.opensOn ?? "9999";
  const passed = letters.filter((memory) => memory.privacy === "after-passing");
  const dated = letters.filter((memory) => memory.privacy === "on-date");
  const sealed = dated
    .filter((memory) => opensOn(memory) > today)
    .toSorted((a, b) => opensOn(a).localeCompare(opensOn(b)));
  const opened = dated
    .filter((memory) => opensOn(memory) <= today)
    .toSorted((a, b) => opensOn(b).localeCompare(opensOn(a)));
  const piles = [
    { value: "sealed", title: "Still sealed", list: sealed },
    { value: "opened", title: "Already opened", list: opened },
    { value: "passed", title: "After you’re gone", list: passed },
  ];
  return (
    <div className="relative mt-8">
      <StatusMenu
        value={show}
        onChange={setShow}
        statuses={piles.map(({ value, title, list }) => ({ value, label: title, count: list.length }))}
      />
      <div className="grid gap-10">
        {piles.map(
          ({ value, title, list }) =>
            list.length > 0 &&
            (show === "all" || show === value) && (
              <Pile key={title} title={title}>
                {list.map((memory) => (
                  <li key={memory.id}>
                    <WrittenRow memory={memory} today={today} />
                  </li>
                ))}
              </Pile>
            ),
        )}
      </div>
    </div>
  );
}

/** A letter this member wrote for someone else. */
const written = (memory: Memory) => memory.privacy === "on-date" || memory.privacy === "after-passing";

/** Whole days from one YYYY-MM-DD to another. */
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** "tomorrow", "in 3 days"; nothing when it is further than two months away, where the date says enough. */
function soon(today: string, day: string): string {
  const days = daysBetween(today, day);
  if (days === 1) return " · tomorrow";
  return days <= 60 ? ` · in ${days} days` : "";
}

/** The next day, YYYY-MM-DD: the first a letter can still be moved to. */
const dayAfter = (day: string) => new Date(Date.parse(day) + 86_400_000).toISOString().slice(0, 10);

function WrittenRow({ memory, today }: { memory: Memory; today: string }) {
  const toast = useToast();
  const [asking, setAsking] = useState<"delete" | "move" | null>(null);
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState(memory.reveal?.opensOn ?? "");

  async function remove() {
    setBusy(true);
    await deleteMemory();
    const undo = removeMemory(memory.id);
    setBusy(false);
    setAsking(null);
    toast({ tone: "success", message: "The letter was deleted.", action: { label: "Undo", onClick: undo } });
  }

  function move() {
    if (!memory.reveal || !day) return;
    keepMemory({ ...memory, reveal: { ...memory.reveal, opensOn: day } });
    setAsking(null);
    toast({ tone: "success", message: `It now opens on ${formatDate(day)}.` });
  }

  const reveal = memory.reveal;
  const names = namesOf(memory);
  const to = names.length ? names.join(names.length > 2 ? ", " : " and ") : "the family";
  const opensOn = reveal?.opensOn;
  const passed = memory.privacy === "after-passing";
  const open = !passed && !!opensOn && opensOn <= today;
  const status = passed
    ? { Icon: Hourglass, words: "Given after you are gone" }
    : !opensOn
      ? { Icon: CalendarClock, words: "No day chosen yet" }
      : open
        ? { Icon: MailOpen, words: `Opened on ${formatDate(opensOn)}` }
        : {
            Icon: Lock,
            words: `Sealed, opens on ${formatDate(opensOn)}${soon(today, opensOn)}${reveal?.tell ? "" : " · a surprise"}`,
          };
  // Once it has opened, who has read it, one by one. A letter for the whole family says nothing.
  const readers =
    open && reveal && reveal.to !== "family"
      ? reveal.to.flatMap((id) => {
          const person = getPerson(id);
          if (!person) return [];
          const read = reveal.readBy?.find((each) => each.id === id);
          return [{ id, name: person.firstName, on: read?.on }];
        })
      : [];
  return (
    <div
      className={cn(
        row,
        boxHover,
        "relative grid-cols-[auto_minmax(0,1fr)_auto]! items-start bg-paper shadow-soft ring-1 ring-line sm:items-center",
      )}
    >
      <Envelope kind={passed ? "passed" : open ? "coming" : "waiting"} to={names[0] ?? "Family"} />
      <span className="grid min-w-0 gap-1">
        {/* The link reaches over the whole row, under the three dots. */}
        <Link
          href={`/memories/${memory.id}`}
          className="font-display text-xl leading-tight text-ink after:absolute after:inset-0 after:rounded-sm group-hover:text-forest focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-forest sm:text-2xl"
        >
          {memory.title}
        </Link>
        <span className="text-ink-soft">To {to}</span>
        <span className="flex items-start gap-2 text-walnut lining-nums">
          <status.Icon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
          {status.words}
        </span>
        {readers.map(({ id, name, on }) => (
          <span key={id} className={cn("flex items-start gap-2 lining-nums", on ? "text-forest" : "text-ink-soft")}>
            {on ? (
              <CheckCheck aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
            ) : (
              <Clock aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
            )}
            {on ? `${name} read it on ${formatDate(on)}` : `${name} hasn’t read it yet`}
          </span>
        ))}
      </span>
      <LetterMenu
        memory={memory}
        onMove={!passed && !open ? () => setAsking("move") : undefined}
        onDelete={() => setAsking("delete")}
      />
      <Modal
        open={asking === "delete"}
        onClose={() => setAsking(null)}
        title={`Delete “${memory.title}”?`}
        description={
          open
            ? "It will be taken away from the people it was for, with everything in it."
            : "It will be gone, and nobody will receive it."
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(null)}>
              Keep it
            </Button>
            <Button variant="danger" loading={busy} onClick={remove}>
              Delete letter
            </Button>
          </>
        }
      />
      <Modal
        open={asking === "move"}
        onClose={() => setAsking(null)}
        title="Change the day it opens"
        description={`“${memory.title}”, for ${to}. It stays sealed until then.`}
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(null)}>
              Cancel
            </Button>
            <Button onClick={move} disabled={!day || day === opensOn}>
              Save the new day
            </Button>
          </>
        }
      >
        <DateInput label="The day it opens" min={dayAfter(today)} className="w-full" value={day} onChange={setDay} />
      </Modal>
    </div>
  );
}

/** The three dots on a letter written here: change it, move the day it opens while still sealed, or delete it. */
function LetterMenu({ memory, onMove, onDelete }: { memory: Memory; onMove?: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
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

  const item = cn(menuRow, "[&_svg]:size-5 [&_svg]:text-walnut");
  return (
    <div ref={root} className={cn("relative", open && "z-30")}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((now) => !now)}
        className="grid size-12 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-linen hover:text-forest aria-expanded:bg-linen aria-expanded:text-forest [&_svg]:size-6"
      >
        <Ellipsis aria-hidden="true" />
        <span className="sr-only">Options for {memory.title}</span>
      </button>
      {open && (
        <ul className={cn(menuPanel, "top-full right-0 w-56")}>
          <li>
            <Link href={`/memories/${memory.id}/edit`} className={item}>
              <PencilLine aria-hidden="true" />
              Edit
            </Link>
          </li>
          {onMove && (
            <li>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onMove();
                }}
                className={item}
              >
                <CalendarClock aria-hidden="true" />
                Change the day it opens
              </button>
            </li>
          )}
          <li>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDelete();
              }}
              className={cn(item, "text-danger hover:bg-danger-soft [&_svg]:text-danger")}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
