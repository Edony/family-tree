"use client";

import { Ellipsis, Eye, Flag, Hourglass, Lock, Mail, Mic, Pause, Pencil, Play, Trash2, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useStopOnLeave } from "@/lib/use-stop-on-leave";
import { Avatar, Badge, Button, ButtonLink, Loading, Modal, menuPanel, menuRow, useToast } from "@/components/ui";
import { currentPersonId, family, fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { isSealed } from "@/lib/memories";
import { OpensOn } from "@/features/reveal/opens-on";
import { minutes } from "@/lib/memory-kinds";
import { deleteMemory } from "@/features/memory-editor/editor-state";
import { Wave } from "@/features/timeline/memory-card";
import { PhotoViewer } from "@/features/timeline/photo-viewer";
import { ReportDialog, useReported } from "@/features/report/report-button";
import { Conversation, Hearts, personHref } from "./memory-talk";
import { Magnified, MagnifierButton } from "./magnifier";
import { ReadAloud } from "./read-aloud";
import { isGiven, justOpened, useOpened } from "@/features/reveal/opened";
import { BackToLetters } from "@/features/letters/letter-ways";
import { BackToVault } from "@/features/vault/back-to-vault";
import { removeMemory } from "@/features/vault/vault-store";
import { useInBrowser, useSavedMemory } from "./saved-memories";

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
          ? [Mail, <OpensOn key="opens" day={reveal.opensOn!} />]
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

/** Behind "…" on a memory someone else added, where the author has their buttons: telling the team about it. */
function ForOthers({ memory, className }: { memory: Memory; className?: string }) {
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const reported = useReported(memory.id);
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

  return (
    <div ref={root} className={cn(open && "z-30", className)}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label="Options for this memory"
        onClick={() => setOpen((now) => !now)}
        className="group/dots grid size-12 cursor-pointer place-items-center sm:size-11"
      >
        {/* Solid, to stand out on any photo. On a phone the circle is drawn smaller than what can be tapped. */}
        <span className="grid size-9 place-items-center rounded-full bg-paper text-ink shadow-lifted transition-colors group-hover/dots:text-forest sm:size-11">
          <Ellipsis aria-hidden="true" strokeWidth={2.5} className="size-5 sm:size-6" />
        </span>
      </button>
      {open && (
        <div className={cn(menuPanel, "top-full right-0 mt-1! w-max p-1!")}>
          {reported ? (
            <p className="flex min-h-10 items-center gap-2 px-3 text-sm text-ink-soft [&_svg]:size-4">
              <Flag aria-hidden="true" />
              You reported this
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setReporting(true);
              }}
              className={cn(menuRow, "min-h-10! gap-2! text-sm! max-sm:min-h-12! [&_svg]:size-4")}
            >
              <Flag aria-hidden="true" />
              Report this memory
            </button>
          )}
        </div>
      )}
      <ReportDialog
        kind="memory"
        about={memory.id}
        excerpt={memory.title}
        author={memory.addedBy}
        open={reporting}
        onClose={() => setReporting(false)}
      />
    </div>
  );
}

/** Only the member who added a memory can change it, choose who sees it, or delete it. */
function ForTheAuthor({ memory, className }: { memory: Memory; className?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    await deleteMemory();
    const undo = removeMemory(memory.id);
    setAsking(false);
    setBusy(false);
    toast({
      tone: "success",
      message: "The memory was deleted.",
      action: {
        label: "Undo",
        onClick: () => {
          undo();
          router.push(`/memories/${memory.id}`);
        },
      },
    });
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
        description="It will be taken away for everyone in the family, with its photos, its story and what the family wrote under it."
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
  const page = useStopOnLeave<HTMLElement>();
  const router = useRouter();
  // A memory left for this member is opened on its own screen the first time.
  const given = isGiven(id);
  const opened = useOpened(id);
  const [arriving] = useState(() => justOpened(id));
  const [magnifier, setMagnifier] = useState(false);
  // Next keeps a page you leave, hidden, as it was: the magnifier is put away, so it isn't out on coming back.
  useLayoutEffect(() => () => setMagnifier(false), []);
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
  const letter = !cover && !memory.video && !memory.voice && memory.kind !== "diary";
  const diary = memory.kind === "diary";
  const mine = memory.addedBy === currentPersonId;
  // Hearts and comments belong to what the family shares. A letter left for one person stays between the two of them.
  const talk = memory.privacy === "family" || memory.reveal?.to === "family";
  // Something someone else shared with the family can be reported to the team.
  const reportable = talk && !mine;

  function open(event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setViewing(Number(event.currentTarget.dataset.at));
  }

  const back = given ? <BackToLetters /> : <BackToVault orBack />;
  const when = (
    <>
      {formatWhen(memory.eventDate, memory.dateKnown)}
      {memory.place && <> · {memory.place}</>}
    </>
  );
  const title = <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.05] font-normal">{memory.title}</h1>;

  return (
    <article
      ref={page}
      className={cn(
        "mx-auto grid w-full max-w-7xl gap-10 px-5 pt-6 pb-16 sm:px-8 lg:gap-12 lg:px-12",
        arriving && "animate-[arrive_1.4s_ease-out]",
      )}
    >
      {/* The photo across the page with the title on it; the author's buttons sit on its corner. */}
      <header className="grid gap-4 wrap-anywhere">
        {cover ? (
          <>
            {back}
            <div className="relative h-[26rem] overflow-hidden rounded-2xl bg-forest-deep shadow-lifted sm:h-[min(68vh,42rem)] sm:min-h-80 print:h-auto print:min-h-0 print:overflow-visible print:rounded-none print:bg-transparent print:shadow-none">
              <button
                type="button"
                data-at={0}
                onClick={open}
                className="group absolute inset-0 cursor-zoom-in print:static"
              >
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 1200px, 100vw"
                  unoptimized={cover.src.startsWith("blob:")}
                  className={cn(
                    "object-cover transition duration-700 group-hover:scale-[1.02] motion-reduce:transition-none",
                    // The whole photo on paper, not only the part that fits across the screen.
                    "print:static! print:h-auto! print:max-h-[14cm] print:w-auto!",
                    // People stand in the upper part of a photo taken upright.
                    cover.height > cover.width && "object-[50%_25%]",
                    old && "contrast-95 sepia-35",
                  )}
                />
                <span className="sr-only">See the photo large</span>
              </button>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 grid gap-3 bg-linear-to-t from-forest-deep/90 via-forest-deep/40 to-transparent p-6 pt-24 text-on-forest sm:p-10 sm:pt-32 print:static print:bg-none print:p-0 print:pt-6 print:text-ink">
                <p className="text-lg text-on-forest/80 lining-nums print:text-ink-soft">{when}</p>
                {title}
              </div>
              {mine && <ForTheAuthor memory={memory} className="absolute top-4 right-4 print:hidden" />}
              {reportable && (
                <ForOthers memory={memory} className="absolute top-2 right-2 sm:top-4 sm:right-4 print:hidden" />
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex min-h-11 items-center justify-between gap-4 print:hidden">
              {back}
              {mine && <ForTheAuthor memory={memory} className="ml-auto" />}
              {reportable && <ForOthers memory={memory} className="relative ml-auto max-sm:-mr-1.5" />}
            </div>
            {/* A memory that is only a voice: the voice takes the photo's place, with the title on it. */}
            {memory.voice && !memory.video ? (
              <VoicePlayer memory={memory}>
                <p className="text-lg text-on-forest/80 lining-nums print:text-ink-soft">{when}</p>
                {title}
              </VoicePlayer>
            ) : (
              <div className="grid gap-3 text-ink">
                <p className="text-lg text-walnut lining-nums">{when}</p>
                {title}
              </div>
            )}
            {/* A memory with only a film: the film takes the photo's place. */}
            {memory.video && (
              <video
                src={memory.video.src}
                controls
                preload="metadata"
                aria-label="The video of this memory"
                className="mt-4 aspect-video max-h-[68vh] w-full rounded-2xl bg-forest-deep shadow-lifted print:hidden"
              />
            )}
            {memory.voice && memory.video && <VoicePlayer memory={memory} />}
          </>
        )}
      </header>

      {/* The story and, beside it, a card with who added it, who sees it, who is in it and the hearts. */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="grid min-w-0 content-start gap-10">
          {(rest.length > 0 || (cover && memory.video)) && (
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
              {cover && memory.video && (
                <li className="print:hidden">
                  <button
                    type="button"
                    data-at={photos.length}
                    onClick={open}
                    className="relative block size-24 cursor-zoom-in overflow-hidden rounded-lg bg-forest-deep shadow-soft ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-2 hover:ring-gold motion-reduce:hover:translate-y-0 sm:size-28"
                  >
                    <video
                      src={`${memory.video.src}#t=0.5`}
                      preload="metadata"
                      muted
                      playsInline
                      aria-hidden="true"
                      className="size-full object-cover"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-forest-deep/20">
                      <span className="grid size-10 place-items-center rounded-full bg-paper/90 text-forest">
                        <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
                      </span>
                    </span>
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-forest-deep/80 px-2 text-sm text-ivory lining-nums">
                      {minutes(memory.video.seconds)}
                    </span>
                    <span className="sr-only">Play the video</span>
                  </button>
                </li>
              )}
            </ul>
          )}
          {memory.text && (
            // Side by side on a phone too, each taking half the row; under each other when bigger words need the room.
            <div className="-mb-5 grid grid-cols-[repeat(auto-fit,minmax(10.75rem,1fr))] gap-2.5 whitespace-nowrap sm:flex sm:flex-wrap print:hidden">
              <ReadAloud title={memory.title} text={memory.text} by={by?.firstName} className="max-sm:px-3" />
              <MagnifierButton on={magnifier} onChange={setMagnifier} className="max-sm:px-3" />
            </div>
          )}
          {memory.text && (
            <Magnified
              on={magnifier}
              className={cn(
                "grid max-w-read gap-4 wrap-anywhere print:rotate-0 print:bg-none print:bg-transparent print:p-0 print:shadow-none",
                letter && "-rotate-[0.4deg] bg-[#eeeae0] px-7 py-9 shadow-soft sm:px-12 sm:py-12",
                diary && "ruled bg-ivory py-9 pr-7 pl-12 shadow-soft sm:pr-12 sm:pl-16",
              )}
            >
              <p
                className={cn(
                  "whitespace-pre-line text-ink",
                  diary ? "font-hand text-[1.375rem] leading-[1.75rem]" : "font-display text-[1.5rem] leading-[1.6]",
                )}
              >
                {memory.text}
              </p>
              {by && <p className="font-hand text-2xl text-walnut">– {by.firstName}</p>}
            </Magnified>
          )}
          {memory.recipe && <RecipeCard memory={memory} />}
          {cover && memory.voice && <VoicePlayer memory={memory} />}
        </div>

        <aside className="grid content-start gap-5 self-start rounded-xl bg-paper p-6 shadow-soft ring-1 ring-line lg:sticky lg:top-8 print:hidden">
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

/**
 * A recorded voice, played here: a large button, the shape of the voice filling in gold as it plays, and the time.
 * Tapping the shape, or the arrow keys on it, moves through the recording. A memory that is only a voice shows it
 * large, with the title on it; a voice added to photos sits under them, smaller.
 */
function VoicePlayer({ memory, children }: { memory: Memory; children?: ReactNode }) {
  const voice = memory.voice!;
  const speaker = getPerson(memory.people[0]);
  const sound = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(voice.seconds);
  const large = children !== undefined;

  return (
    <section
      aria-label="The recording"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] gap-6 rounded-2xl bg-forest-deep text-on-forest shadow-lifted",
        large
          ? "min-h-[22rem] content-between p-6 pt-8 sm:p-10 print:min-h-0 print:bg-transparent print:p-0 print:text-ink print:shadow-none"
          : "max-w-3xl p-5 sm:p-6 print:hidden",
      )}
    >
      {large && <div className="grid gap-3">{children}</div>}
      <div className="flex items-center gap-4 sm:gap-6 print:hidden">
        <button
          type="button"
          onClick={() => (playing ? sound.current?.pause() : void sound.current?.play())}
          className={cn(
            "grid shrink-0 cursor-pointer place-items-center rounded-full bg-ivory text-forest shadow-soft transition hover:bg-paper",
            large ? "size-16 sm:size-20" : "size-14",
          )}
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-7 fill-current" />
          ) : (
            <Play aria-hidden="true" className="ml-1 size-7 fill-current" />
          )}
          <span className="sr-only">{playing ? "Pause" : "Play"} the recording</span>
        </button>
        <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-2">
          <div className="relative">
            <Wave seed={memory.id} played={length ? at / length : 0} className="h-12 sm:h-14" />
            <input
              type="range"
              min={0}
              max={length || 1}
              step={1}
              value={Math.min(at, length)}
              onChange={(event) => {
                const to = Number(event.target.value);
                if (sound.current) sound.current.currentTime = to;
                setAt(to);
              }}
              aria-label="Where in the recording"
              aria-valuetext={`${minutes(at)} of ${minutes(length)}`}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </div>
          <p className="flex items-center justify-between gap-3 text-on-forest-soft">
            <span className="inline-flex min-w-0 items-center gap-2">
              <Mic aria-hidden="true" className="size-4.5 shrink-0 text-on-forest-gold" strokeWidth={1.75} />
              <span className="truncate">{speaker ? `${speaker.firstName}’s voice` : "A voice"}</span>
            </span>
            <span className="shrink-0 lining-nums tabular-nums">
              {minutes(at)} / {minutes(length)}
            </span>
          </p>
        </div>
      </div>
      <audio
        ref={sound}
        src={voice.src}
        preload="metadata"
        onLoadedMetadata={(event) => {
          // A recording made in a browser may not know its length; then the length kept with it is used.
          const known = event.currentTarget.duration;
          if (Number.isFinite(known)) setLength(known);
        }}
        onTimeUpdate={(event) => setAt(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </section>
  );
}

/** A recipe as the family wrote it down: what goes in, and how. */
function RecipeCard({ memory }: { memory: Memory }) {
  const recipe = memory.recipe!;
  return (
    <section
      aria-label="The recipe"
      className="grid max-w-read gap-8 wrap-anywhere border-t-4 border-gold/60 bg-paper p-7 shadow-soft ring-1 ring-line sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:p-9 print:break-inside-avoid print:shadow-none print:ring-0"
    >
      <div className="grid content-start gap-3">
        <h2 className="text-2xl">Ingredients</h2>
        {recipe.serves && (
          <p className="text-ink-soft">Serves {recipe.serves[0].toLowerCase() + recipe.serves.slice(1)}</p>
        )}
        <ul className="grid gap-1.5">
          {recipe.ingredients.map((item) => (
            <li key={item} className="font-hand text-xl leading-snug text-ink">
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid content-start gap-3">
        <h2 className="text-2xl">Method</h2>
        <ol className="grid list-decimal gap-3 pl-5 text-lg text-ink marker:font-display marker:text-walnut">
          {recipe.steps.map((step) => (
            <li key={step} className="pl-1">
              {step}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
