"use client";

import { Eye, Hourglass, Lock, Mail, Pencil, Trash2, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Avatar, Badge, Button, ButtonLink, Loading, Modal, useToast } from "@/components/ui";
import { currentPersonId, family, fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { isSealed } from "@/lib/memories";
import { deleteMemory } from "@/features/memory-editor/editor-state";
import { PhotoViewer } from "@/features/timeline/photo-viewer";
import { Conversation, Hearts, personHref } from "./memory-talk";
import { isGiven, justOpened, useOpened } from "@/features/reveal/opened";
import { BackToLetters, NextLetter } from "@/features/letters/letter-ways";
import { BackToVault } from "@/features/vault/back-to-vault";
import { forgetMemory, useInBrowser, useSavedMemory } from "./saved-memories";

/** Photos from before 1990 keep the warmth of an old print. */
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

/** A round button on the photo: light paper, readable over any picture. */
const onPhoto =
  "grid size-11 cursor-pointer place-items-center rounded-full bg-paper/90 text-forest shadow-soft ring-1 ring-line/60 backdrop-blur-sm transition-colors hover:bg-paper [&_svg]:size-5";

/** Only the member who added a memory can change it, choose who sees it, or delete it. */
function ForTheAuthor({ memory, className }: { memory: Memory; className?: string }) {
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
    <div className={cn("flex gap-2", className)}>
      <Link href={`/memories/${memory.id}/edit`} aria-label="Edit" title="Edit" className={onPhoto}>
        <Pencil aria-hidden="true" />
      </Link>
      <Link
        href={`/memories/${memory.id}/edit#editor-who`}
        aria-label="Change who sees it"
        title="Change who sees it"
        className={onPhoto}
      >
        <Eye aria-hidden="true" />
      </Link>
      <button
        type="button"
        aria-label="Delete"
        title="Delete"
        onClick={() => setAsking(true)}
        className={cn(onPhoto, "text-danger hover:bg-danger-soft")}
      >
        <Trash2 aria-hidden="true" />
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

/**
 * A memory on its own page: the photo across the page with its title on it, the other photos under it, and
 * the story beside a card that says who added it and who sees it. A memory without a photo is shown as the
 * letter it is, on paper. Under the story, the people in it and what the family remembers of the same day.
 * A memory saved in this tab is shown as it was saved.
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
  const letter = !cover && !memory.video;
  const mine = memory.addedBy === currentPersonId;
  // Hearts and comments belong to what the family shares. A letter left for one person stays between the two of them.
  const talk = memory.privacy === "family" || memory.reveal?.to === "family";

  function open(event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setViewing(Number(event.currentTarget.dataset.at));
  }

  const back = given ? <BackToLetters /> : <BackToVault />;
  const when = (
    <>
      {formatWhen(memory.eventDate, memory.dateKnown)}
      {memory.place && <> · {memory.place}</>}
    </>
  );
  const title = <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.05] font-normal">{memory.title}</h1>;

  return (
    <article
      className={cn(
        "mx-auto grid w-full max-w-7xl gap-10 px-5 pt-6 pb-16 sm:px-8 lg:gap-12 lg:px-12",
        arriving && "animate-[arrive_1.4s_ease-out]",
      )}
    >
      {/* The photo across the page with the title on it; the author's buttons sit on its corner. */}
      <header className="grid gap-4">
        {cover ? (
          <>
            {back}
            <div className="relative h-[26rem] overflow-hidden rounded-2xl bg-forest-deep shadow-lifted sm:h-[min(68vh,42rem)] sm:min-h-80">
              <button type="button" data-at={0} onClick={open} className="group absolute inset-0 cursor-zoom-in">
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 1200px, 100vw"
                  unoptimized={cover.src.startsWith("blob:")}
                  className={cn(
                    "object-cover transition duration-700 group-hover:scale-[1.02] motion-reduce:transition-none",
                    old && "contrast-95 sepia-35",
                  )}
                />
                <span className="sr-only">See the photo large</span>
              </button>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 grid gap-3 bg-linear-to-t from-forest-deep/90 via-forest-deep/40 to-transparent p-6 pt-24 text-on-forest sm:p-10 sm:pt-32">
                <p className="text-lg text-on-forest/80 lining-nums">{when}</p>
                {title}
              </div>
              {mine && <ForTheAuthor memory={memory} className="absolute top-4 right-4" />}
            </div>
          </>
        ) : (
          <>
            <div className="flex min-h-11 items-center justify-between gap-4">
              {back}
              {mine && <ForTheAuthor memory={memory} className="ml-auto" />}
            </div>
            <div className="grid gap-3 text-ink">
              <p className="text-lg text-walnut lining-nums">{when}</p>
              {title}
            </div>
            {/* A memory with only a film: the film takes the photo's place. */}
            {memory.video && (
              <video
                src={memory.video.src}
                controls
                preload="metadata"
                aria-label="The video of this memory"
                className="mt-4 aspect-video max-h-[68vh] w-full rounded-2xl bg-forest-deep shadow-lifted"
              />
            )}
          </>
        )}
      </header>

      {/* The story and, beside it, a card with who added it, who sees it, who is in it and the hearts. */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="grid min-w-0 content-start gap-10">
          {rest.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {rest.map((photo, i) => (
                <li key={photo.src}>
                  <button
                    type="button"
                    data-at={i + 1}
                    onClick={open}
                    className="relative block size-24 cursor-zoom-in overflow-hidden rounded-lg shadow-soft ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-2 hover:ring-gold motion-reduce:hover:translate-y-0 sm:size-28"
                  >
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="112px"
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
          {memory.text && (
            <div
              className={cn(
                "grid max-w-read gap-4",
                letter && "photo-back -rotate-[0.4deg] px-7 py-9 shadow-soft sm:px-12 sm:py-12",
              )}
            >
              <p className="font-display text-[1.5rem] leading-[1.6] whitespace-pre-line text-ink">{memory.text}</p>
              {by && <p className="font-hand text-2xl text-walnut">– {by.firstName}</p>}
            </div>
          )}
          {cover && memory.video && (
            <video
              id="video"
              src={memory.video.src}
              controls
              preload="metadata"
              aria-label="The video of this memory"
              className="aspect-video w-full max-w-3xl rounded-lg bg-forest-deep shadow-lifted"
            />
          )}
        </div>

        <aside className="grid content-start gap-5 self-start rounded-xl bg-paper p-6 shadow-soft ring-1 ring-line lg:sticky lg:top-8">
          <p className="flex items-center gap-3 text-ink-soft">
            {by && <Avatar name={fullName(by)} photo={by.photo} size="sm" decorative />}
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
          <div>
            <SeenBy memory={memory} />
          </div>
          {people.length > 0 && (
            <section aria-labelledby="in-this-memory" className="grid gap-3 border-t border-line pt-5">
              <h2 id="in-this-memory" className="font-sans text-base font-medium text-ink">
                In this memory
              </h2>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-1">
                {people.map((person) => (
                  <li key={person.id}>
                    <Link
                      href={personHref(person.id)}
                      title={fullName(person)}
                      className="-mx-1.5 flex min-h-tap min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1 text-ink transition-colors hover:bg-linen hover:text-forest"
                    >
                      <Avatar name={fullName(person)} photo={person.photo} size="sm" decorative />
                      <span className="truncate">{person.firstName}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {talk && (
            <div className="border-t border-line pt-5">
              <Hearts memoryId={memory.id} />
            </div>
          )}
        </aside>
      </div>

      {talk && <Conversation memory={memory} />}
      {given && <NextLetter id={memory.id} />}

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
