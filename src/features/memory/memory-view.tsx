"use client";

import { ArrowDown, Hourglass, Lock, Mail, Pencil } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { Avatar, ButtonLink, Loading } from "@/components/ui";
import { family, fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { PhotoViewer } from "@/features/timeline/photo-viewer";
import { useInBrowser, useSavedMemory } from "./saved-memories";

/** Photos from before 1990 keep the warmth of an old print, and their backs were written in pencil. */
const OLD = 1990;

function namesOf(to: "family" | string[]): string {
  if (to === "family") return "the family";
  const names = to.map((id) => getPerson(id)?.firstName).filter(Boolean) as string[];
  return names.length < 2 ? (names[0] ?? "them") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Who can see it, in one line, for every level but the family's own. */
function Keeping({ memory }: { memory: Memory }) {
  const { privacy, reveal } = memory;
  if (privacy === "family" || (privacy !== "me" && !reveal)) return null;
  const [Icon, words] =
    privacy === "me"
      ? [Lock, "Only you can see this memory."]
      : privacy === "after-passing"
        ? [Hourglass, `Kept sealed for ${namesOf(reveal!.to)}, until after your passing.`]
        : [
            Mail,
            `Sealed until ${formatDate(reveal!.opensOn!)}, for ${namesOf(reveal!.to)}. ${
              reveal!.tell ? "They know it is waiting." : "It will be a surprise."
            }`,
          ];
  return (
    <p className="flex items-start gap-3 text-ink-soft">
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-walnut" strokeWidth={1.75} />
      {words}
    </p>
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

const editLink =
  "inline-flex min-h-tap items-center gap-2 rounded-full border-2 border-line-strong bg-paper px-5 font-medium text-forest transition-colors hover:border-forest [&_svg]:size-5";

/**
 * A memory on its own page, in the shape of the concept's photo view: the photo large on its paper mat,
 * and beside it the title, the date and what the family wrote on the back. A memory without a
 * photo is shown as the letter it is. A memory saved in this tab is shown as it was saved.
 */
export function MemoryView({ id, memory: kept }: { id: string; memory?: Memory }) {
  const saved = useSavedMemory(id);
  const inBrowser = useInBrowser();
  const memory = saved ?? kept;
  const [viewing, setViewing] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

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

  function open(event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setViewing(Number(event.currentTarget.dataset.at));
  }

  const about = (
    <>
      <div className="grid gap-3">
        <h1 className="text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.05] font-normal text-ink">{memory.title}</h1>
        <p className="text-lg text-walnut lining-nums">
          {formatWhen(memory.eventDate, memory.dateKnown)}
          {memory.place && <> · {memory.place}</>}
        </p>
      </div>
      <Keeping memory={memory} />
    </>
  );

  const edit = (
    <Link href={`/memories/${memory.id}/edit`} className={editLink}>
      <Pencil aria-hidden="true" />
      Edit
    </Link>
  );

  return (
    <article>
      <section>
        {letter ? (
          <div className="mx-auto grid w-full max-w-3xl gap-10 px-5 pt-10 pb-16 sm:px-8 lg:pt-16 lg:pb-20">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="grid gap-4">{about}</div>
              {edit}
            </div>
            {memory.text && <PhotoBack memory={memory} letter />}
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 pt-8 pb-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)] lg:items-center lg:gap-14 lg:px-12 lg:pt-12 lg:pb-16">
            {/* On a phone the title comes first, above the photo; beside it on a computer. */}
            <div className="grid gap-4 lg:hidden">{about}</div>
            <div className="grid min-w-0 justify-items-center gap-5">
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
              {rest.length > 0 && (
                <ul className="flex max-w-full gap-2.5 overflow-x-auto p-1">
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
                </ul>
              )}
            </div>
            <div className="grid content-center gap-6">
              <div className="grid gap-6 max-lg:hidden">{about}</div>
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
              <div>{edit}</div>
            </div>
          </div>
        )}
      </section>

      <div className="mx-auto grid w-full max-w-4xl gap-12 px-5 pt-4 pb-16 sm:px-8">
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
            src={memory.video.src}
            controls
            preload="metadata"
            aria-label="The video of this memory"
            className="mx-auto aspect-video w-full max-w-3xl rounded-sm bg-forest-deep shadow-lifted"
          />
        )}

        {people.length > 0 && (
          <section aria-labelledby="in-this-memory">
            <h2 id="in-this-memory" className="text-[1.75rem] text-ink">
              In this memory
            </h2>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-4">
              {people.map((person) => (
                <li key={person.id} className="flex items-center gap-3 text-lg">
                  <Avatar name={fullName(person)} photo={person.photo} size="md" decorative />
                  {person.firstName}
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="border-t border-line pt-5 text-ink-soft">
          Added by {by ? by.firstName : family.name} on {formatDate(memory.addedOn)}.
        </p>
      </div>

      {viewing !== null && (
        <PhotoViewer
          memory={memory}
          start={viewing}
          onClose={() => {
            setViewing(null);
            opener.current?.focus();
          }}
        />
      )}
    </article>
  );
}
