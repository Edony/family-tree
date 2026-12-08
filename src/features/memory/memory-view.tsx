"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Eye,
  Feather,
  Hourglass,
  Lock,
  Mail,
  Pencil,
  Play,
  Trash2,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { actionPill, Avatar, Badge, Button, ButtonLink, Loading, Modal, useToast } from "@/components/ui";
import { currentPersonId, family, fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { isSealed } from "@/lib/memories";
import { deleteMemory } from "@/features/memory-editor/editor-state";
import { PhotoViewer } from "@/features/timeline/photo-viewer";
import { memoriesOf } from "@/features/timeline/timeline-data";
import { Conversation, Hearts, personHref } from "./memory-talk";
import { isGiven, justOpened, useOpened } from "@/features/reveal/opened";
import { BackToLetters, NextLetter } from "@/features/letters/letter-ways";
import { BackToVault, fromVault } from "@/features/vault/back-to-vault";
import { forgetMemory, useInBrowser, useSavedMemory } from "./saved-memories";

/** Photos from before 1990 keep the warmth of an old print, and their backs were written in pencil. */
const OLD = 1990;

function namesOf(to: "family" | string[]): string {
  if (to === "family") return "the family";
  const names = to.map((id) => getPerson(id)?.firstName).filter(Boolean) as string[];
  return names.length < 2 ? (names[0] ?? "them") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Who can see it, in a word or two. */
function SeenBy({ memory }: { memory: Memory }) {
  const { privacy, reveal } = memory;
  const forYou =
    reveal && reveal.to !== "family" && reveal.to.includes(currentPersonId) && memory.addedBy !== currentPersonId;
  const [Icon, words] = forYou
    ? [privacy === "after-passing" ? Hourglass : Mail, "Left for you"]
    : privacy === "me"
      ? [Lock, "Only you"]
      : privacy === "after-passing"
        ? [Hourglass, "After passing"]
        : privacy === "on-date" && reveal && isSealed(memory)
          ? [Mail, `Opens ${formatDate(reveal.opensOn!)}`]
          : privacy === "on-date" && reveal && reveal.to !== "family"
            ? [Mail, `For ${namesOf(reveal.to)}`]
            : [Users, "The family"];
  return (
    <Badge tone={privacy === "family" ? "sage" : "gold"} icon={<Icon aria-hidden="true" strokeWidth={1.75} />}>
      <span className="sr-only">Who can see it: </span>
      {words}
    </Badge>
  );
}

/** The date as it is written in a corner of the back of a photo: "June ’12", "’74", "c. ’75". */
function cornerDate(memory: Memory): string {
  const year = `’${memory.eventDate.slice(2, 4)}`;
  if (memory.dateKnown === "around") return `c. ${year}`;
  if (memory.dateKnown === "year") return year;
  const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(
    new Date(`${memory.eventDate}T00:00:00Z`),
  );
  return `${month} ${year}`;
}

/** As much as fits on the back of a photo. A longer story starts there and is told in full under the photo. */
const ON_THE_BACK = 280;
/** A letter longer than this is set in type rather than handwriting, so it reads easily to the end. */
const BY_HAND = 700;

const isLong = (memory: Memory) => memory.text.length > ON_THE_BACK;

/** The story, written on the back of the photo by the person who added it, and signed with their initial. */
function PhotoBack({ memory, letter }: { memory: Memory; letter?: boolean }) {
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  const by = getPerson(memory.addedBy);
  const cut = !letter && isLong(memory);
  const typed = letter && memory.text.length > BY_HAND;
  return (
    <div
      className={cn(
        "photo-back relative shadow-[0_1px_2px_rgb(60_40_20/0.1),0_18px_30px_-18px_rgb(60_40_20/0.45)]",
        letter ? "-rotate-[0.6deg] px-7 pt-7 pb-9 sm:px-12 sm:pt-10 sm:pb-12" : "-rotate-[1.2deg] px-5 pt-5 pb-6",
        typed
          ? "font-display text-ink"
          : old
            ? "font-hand text-[#5A5F58]"
            : "font-[family-name:var(--font-nothing)] text-[#33456B]",
      )}
    >
      <span className="absolute top-3 right-4 rotate-[4deg] text-lg">{cornerDate(memory)}</span>
      <p
        className={cn(
          "mt-7 whitespace-pre-line",
          !typed && "origin-top-left -rotate-[1deg]",
          typed
            ? "text-[1.375rem] leading-[1.6]"
            : letter
              ? "text-[1.5rem] leading-[1.6]"
              : "text-[1.3125rem] leading-[1.45]",
          cut && "line-clamp-5",
        )}
      >
        {memory.text}
        {by && !cut && <span className="whitespace-nowrap"> – {by.firstName.charAt(0)}.</span>}
      </p>
    </div>
  );
}

const pill = actionPill;

/** Only the member who added a memory can change it, choose who sees it, or delete it. */
function ForTheAuthor({ memory }: { memory: Memory }) {
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    await deleteMemory();
    forgetMemory(memory.id);
    setAsking(false);
    setBusy(false);
    toast({ tone: "success", message: "The memory was deleted." });
    router.push("/timeline");
  }

  return (
    <div className="flex flex-wrap gap-2 max-sm:gap-1.5">
      <Link href={`/memories/${memory.id}/edit`} className={pill}>
        <Pencil aria-hidden="true" />
        Edit
      </Link>
      <Link href={`/memories/${memory.id}/edit#editor-who`} className={pill}>
        <Eye aria-hidden="true" />
        {/* Shorter on a phone, so the three fit on one line. */}
        <span className="sm:hidden">Who sees it</span>
        <span className="max-sm:hidden">Change who sees it</span>
      </Link>
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={cn(pill, "text-danger hover:border-danger hover:bg-danger-soft max-sm:px-3")}
      >
        <Trash2 aria-hidden="true" />
        <span className="max-sm:sr-only">Delete</span>
      </button>
      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title={`Delete “${memory.title}”?`}
        description="It will be taken away for everyone in the family, with its photos, its story and what the family wrote under it. This cannot be undone."
        actions={
          <>
            <Button variant="outline" onClick={() => setAsking(false)}>
              Keep it
            </Button>
            <Button variant="danger" loading={busy} onClick={remove}>
              Delete memory
            </Button>
          </>
        }
      />
    </div>
  );
}

/** The memories just before and just after this one on the family's timeline. */
function Neighbours({ id }: { id: string }) {
  const from = useSearchParams().get("from");
  const keep = from ? `?${fromVault(from)}` : "";
  const list = memoriesOf(null);
  const at = list.findIndex((memory) => memory.id === id);
  if (at < 0) return null;
  const earlier = list[at - 1];
  const later = list[at + 1];
  return (
    <nav
      aria-label="Earlier and later on the timeline"
      className="grid gap-4 border-t border-line pt-10 sm:grid-cols-2"
    >
      {earlier ? <Neighbour memory={earlier} later={false} keep={keep} /> : <span className="max-sm:hidden" />}
      {later && <Neighbour memory={later} later keep={keep} />}
    </nav>
  );
}

function Neighbour({ memory, later, keep }: { memory: Memory; later: boolean; keep: string }) {
  const Arrow = later ? ArrowRight : ArrowLeft;
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  return (
    <Link
      href={`/memories/${memory.id}${keep}`}
      className={cn(
        "group flex items-center gap-4 rounded-sm bg-paper p-3 pr-5 shadow-soft ring-1 ring-gold/25 transition hover:-translate-y-0.5 hover:ring-gold motion-reduce:hover:translate-y-0",
        later && "sm:flex-row-reverse sm:pr-3 sm:pl-5 sm:text-right",
      )}
    >
      <span className="relative grid size-18 shrink-0 place-items-center overflow-hidden bg-linen">
        {memory.photo ? (
          <Image
            src={memory.photo.src}
            alt=""
            fill
            sizes="72px"
            unoptimized={memory.photo.src.startsWith("blob:")}
            className={cn("object-cover", old && "contrast-95 sepia-35")}
          />
        ) : (
          <Feather aria-hidden="true" className="size-7 text-walnut" strokeWidth={1.5} />
        )}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className={cn("flex items-center gap-1.5 text-ink-soft", later && "sm:justify-end")}>
          {!later && <Arrow aria-hidden="true" className="size-4.5" />}
          {later ? "Later" : "Earlier"}
          {later && <Arrow aria-hidden="true" className="size-4.5" />}
        </span>
        <span className="font-display text-xl leading-snug text-ink group-hover:text-forest">{memory.title}</span>
        <span className="text-walnut lining-nums">{formatWhen(memory.eventDate, memory.dateKnown)}</span>
      </span>
    </Link>
  );
}

/**
 * A memory on its own page, in the shape of the concept's photo view: the photo large on its paper mat,
 * and beside it the title, the date and what the family wrote on the back. A memory without a
 * photo is shown as the letter it is. Under it, the family talks about it. A memory saved in this tab
 * is shown as it was saved.
 */
export function MemoryView({ id, memory: kept }: { id: string; memory?: Memory }) {
  const saved = useSavedMemory(id);
  const inBrowser = useInBrowser();
  const memory = saved ?? kept;
  const [viewing, setViewing] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const router = useRouter();
  // A memory left for this member is opened on its own screen the first time.
  const given = isGiven(id);
  const opened = useOpened(id);
  const [arriving] = useState(() => justOpened(id));
  useEffect(() => {
    if (given && opened === false) router.replace(`/reveal/${id}`);
  }, [given, opened, router, id]);

  if (given && !opened) return <div className="min-h-dvh" />;

  if (!memory) {
    return (
      <div className="mx-auto w-full max-w-4xl px-5 pt-8 pb-16 sm:px-8 lg:pt-14">
        {inBrowser ? (
          <div className="grid justify-items-start gap-5">
            <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-tight font-light text-forest">
              This memory is no longer here
            </h1>
            <p className="max-w-[30em] text-lg text-ink-soft">
              Until the platform keeps memories for good, a new one lives only in the browser tab it was written in.
            </p>
            <ButtonLink href="/memories/new">Add a memory</ButtonLink>
          </div>
        ) : (
          <Loading label="Opening the memory" />
        )}
      </div>
    );
  }

  const photos = memory.photo ? [memory.photo, ...(memory.photos ?? [])] : [];
  const [cover, ...rest] = photos;
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  const people = memory.people.map(getPerson).filter((person) => person !== undefined);
  const by = getPerson(memory.addedBy);
  const videoInFront = cover ? undefined : memory.video;
  const letter = !cover && !memory.video;
  const mine = memory.addedBy === currentPersonId;
  // Hearts and comments belong to what the family shares. A letter left for one person stays between the two of them.
  const talk = memory.privacy === "family" || memory.reveal?.to === "family";

  function open(event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setViewing(Number(event.currentTarget.dataset.at));
  }

  // The way back sits at the top left of the page, above everything else.
  const back = given ? <BackToLetters /> : <BackToVault />;
  // Everything on the page starts on one line at the left, from the way back down to Earlier and Later.
  const frame = cn("mx-auto w-full px-5 sm:px-8", letter ? "max-w-3xl" : "max-w-7xl lg:px-12");

  const about = (
    <>
      <div className="grid gap-3">
        <h1 className="text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.05] font-normal text-ink">{memory.title}</h1>
        <p className="text-lg text-walnut lining-nums">
          {formatWhen(memory.eventDate, memory.dateKnown)}
          {memory.place && <> · {memory.place}</>}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="flex items-center gap-2.5 text-ink-soft">
          {by && <Avatar name={fullName(by)} photo={by.photo} size="xs" decorative />}
          <span>
            Added by{" "}
            {by ? (
              <Link href={personHref(by.id)} className="text-ink underline-offset-4 hover:underline">
                {mine ? "you" : by.firstName}
              </Link>
            ) : (
              family.name
            )}{" "}
            on <span className="lining-nums">{formatDate(memory.addedOn)}</span>
          </span>
        </p>
        <SeenBy memory={memory} />
      </div>
    </>
  );

  return (
    <article className={cn(arriving && "animate-[arrive_1.4s_ease-out]")}>
      <section>
        {letter ? (
          <div className={cn(frame, "grid gap-10 pt-10 pb-12 lg:pt-16")}>
            <div className="grid gap-5">
              {back}
              {about}
            </div>
            {memory.text && <PhotoBack memory={memory} letter />}
            <div className="grid gap-6">
              {talk && <Hearts memoryId={memory.id} />}
              {mine && <ForTheAuthor memory={memory} />}
            </div>
          </div>
        ) : (
          <>
            <div className={cn(frame, "pt-6")}>{back}</div>
            <div
              className={cn(
                frame,
                "grid gap-10 pt-4 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,28rem)] lg:items-center lg:gap-14 lg:pt-6 lg:pb-16",
              )}
            >
              {/* On a phone the title comes first, above the photo; beside it on a computer. */}
              <div className="grid gap-4 lg:hidden">{about}</div>
              <div className="grid min-w-0 justify-items-center gap-5 lg:justify-items-start">
                {cover && (
                  <button type="button" data-at={0} onClick={open} className="block max-w-full cursor-zoom-in">
                    <Image
                      src={cover.src}
                      alt={cover.alt}
                      width={cover.width}
                      height={cover.height}
                      sizes="(min-width: 1024px) 720px, 100vw"
                      unoptimized={cover.src.startsWith("blob:")}
                      priority
                      className={cn(
                        "h-auto max-h-[72vh] w-auto max-w-full bg-paper p-2.5 shadow-lifted ring-1 ring-gold/25 sm:p-3",
                        old && "contrast-95 sepia-35",
                      )}
                    />
                    <span className="sr-only">See the photo large</span>
                  </button>
                )}
                {videoInFront && (
                  <video
                    src={videoInFront.src}
                    controls
                    preload="metadata"
                    aria-label="The video of this memory"
                    className="aspect-video w-full max-w-3xl rounded-sm bg-forest-deep shadow-lifted"
                  />
                )}
                {(rest.length > 0 || (cover && memory.video)) && (
                  <ul className="flex max-w-full gap-2.5 relative overflow-x-auto p-1">
                    {rest.map((photo, i) => (
                      <li key={photo.src}>
                        <button
                          type="button"
                          data-at={i + 1}
                          onClick={open}
                          className="relative block size-16 cursor-zoom-in overflow-hidden rounded-sm shadow-soft ring-1 ring-gold/25 transition hover:-translate-y-0.5 hover:ring-2 hover:ring-gold sm:size-20"
                        >
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            sizes="160px"
                            unoptimized={photo.src.startsWith("blob:")}
                            className={cn("object-cover", old && "contrast-95 sepia-35")}
                          />
                          <span className="sr-only">
                            See photo {i + 2} of {photos.length}
                          </span>
                        </button>
                      </li>
                    ))}
                    {cover && memory.video && (
                      <li>
                        {/* The film is shown under the story; this leads to it. */}
                        <a
                          href="#video"
                          className="relative block size-16 overflow-hidden rounded-sm bg-forest-deep shadow-soft ring-1 ring-gold/25 transition hover:-translate-y-0.5 hover:ring-2 hover:ring-gold sm:size-20"
                        >
                          <video
                            src={`${memory.video.src}#t=0.5`}
                            preload="metadata"
                            muted
                            playsInline
                            aria-hidden="true"
                            className="size-full object-cover"
                          />
                          <span className="absolute inset-0 grid place-items-center">
                            <span className="grid size-8 place-items-center rounded-full bg-paper/90 text-forest">
                              <Play aria-hidden="true" className="ml-0.5 size-4" fill="currentColor" />
                            </span>
                          </span>
                          <span className="sr-only">Watch the video</span>
                        </a>
                      </li>
                    )}
                  </ul>
                )}
              </div>
              <div className="grid content-center gap-6">
                <div className="grid gap-5 max-lg:hidden">{about}</div>
                {memory.text && <PhotoBack memory={memory} />}
                {isLong(memory) && (
                  <a
                    href="#story"
                    className="inline-flex min-h-tap items-center gap-2 justify-self-start font-medium text-forest underline decoration-gold underline-offset-6 hover:decoration-forest [&_svg]:size-5"
                  >
                    Read the whole story
                    <ArrowDown aria-hidden="true" />
                  </a>
                )}
                {talk && <Hearts memoryId={memory.id} />}
                {mine && <ForTheAuthor memory={memory} />}
              </div>
            </div>
          </>
        )}
      </section>

      <div className={cn(frame, "grid gap-14 pt-4 pb-16")}>
        {!letter && isLong(memory) && (
          <section id="story" aria-labelledby="story-title" className="scroll-mt-24">
            <h2 id="story-title" className="text-[1.75rem] text-ink">
              The story
            </h2>
            <p className="mt-4 max-w-read font-display text-[1.5rem] leading-[1.55] whitespace-pre-line text-ink">
              {memory.text}
            </p>
          </section>
        )}

        {memory.video && cover && (
          <video
            id="video"
            src={memory.video.src}
            controls
            preload="metadata"
            aria-label="The video of this memory"
            className="aspect-video w-full max-w-3xl scroll-mt-24 rounded-sm bg-forest-deep shadow-lifted"
          />
        )}

        {people.length > 0 && (
          <section aria-labelledby="in-this-memory">
            <h2 id="in-this-memory" className="text-[1.75rem] text-ink">
              In this memory
            </h2>
            <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-3">
              {people.map((person) => (
                <li key={person.id}>
                  <Link
                    href={personHref(person.id)}
                    className="inline-flex min-h-tap items-center gap-3 rounded-full py-1 pr-4 pl-1 text-lg text-ink transition-colors hover:bg-linen hover:text-forest"
                  >
                    <Avatar name={fullName(person)} photo={person.photo} size="md" decorative />
                    {person.firstName}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {talk && <Conversation memory={memory} />}

        {given ? (
          <NextLetter id={memory.id} />
        ) : (
          <Suspense fallback={null}>
            <Neighbours id={memory.id} />
          </Suspense>
        )}
      </div>

      {viewing !== null && (
        <PhotoViewer
          memory={memory}
          start={viewing}
          onMemory
          onClose={() => {
            setViewing(null);
            opener.current?.focus();
          }}
        />
      )}
    </article>
  );
}
