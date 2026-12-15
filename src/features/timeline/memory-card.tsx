"use client";

import { Hourglass, Images, Lock, Mail, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useStopOnLeave } from "@/lib/use-stop-on-leave";
import { getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { isSealed } from "@/lib/memories";
import { memoryKinds, minutes } from "@/lib/memory-kinds";
import { PhotoViewer } from "./photo-viewer";

/** Photos from before 1990 keep the warmth of an old print, as in the concept. */
export const OLD = 1990;

/** One of the prints under the top one, when a memory has several photos. */
const print = "absolute inset-0 -z-10 bg-paper shadow-soft ring-1 ring-gold/25";

/** Said on a memory the whole family cannot see, or could not until a day came. */
export function privacyBadge(memory: Memory) {
  const { privacy, reveal } = memory;
  if (privacy === "me") return { Icon: Lock, words: "Only me" };
  if (privacy === "after-passing") return { Icon: Hourglass, words: "After passing" };
  if (privacy !== "on-date" || !reveal) return null;
  if (isSealed(memory)) return { Icon: Mail, words: `Opens ${formatDate(reveal.opensOn!)}` };
  if (reveal.to === "family") return null;
  const names = reveal.to.map((id) => getPerson(id)?.firstName).filter(Boolean);
  return { Icon: Mail, words: `For ${names.join(" and ")}` };
}

/**
 * One memory, mounted like a print in an album: the photo on a paper mat, the title and date underneath.
 * A memory with several photos lies on a little pile of prints; the count on it opens all of them, large.
 * A memory without a photo shows its own face: the film, the voice, the recipe card, the diary page, or the first lines
 * of the story. A voice can be played from the card. The rest of the card opens the Memory page.
 */
export function MemoryCard({ memory, wide }: { memory: Memory; wide?: boolean }) {
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  const photo = memory.photo;
  const privacy = privacyBadge(memory);
  // A photo needs no word for what it is; everything else says so, so the mix of a family's memories shows.
  const kind = memory.kind === "photo" ? null : memoryKinds[memory.kind];
  const count = photo ? 1 + (memory.photos?.length ?? 0) : 0;
  const [viewing, setViewing] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <div className="group relative">
      <Link href={`/memories/${memory.id}`} className="block rounded-sm">
        <span className="relative isolate block">
          {count > 1 && (
            <>
              <span aria-hidden="true" className={cn(print, "rotate-[2.5deg]")} />
              <span aria-hidden="true" className={cn(print, "-rotate-[1.5deg]")} />
            </>
          )}
          <span className="relative block bg-paper p-2.5 shadow-[0_1px_2px_rgb(28_36_32/0.08),0_14px_24px_-18px_rgb(28_36_32/0.4)] ring-1 ring-gold/25 transition duration-300 group-hover:-translate-y-0.75 group-hover:shadow-[0_1px_2px_rgb(28_36_32/0.08),0_22px_30px_-18px_rgb(28_36_32/0.45)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
            {photo ? (
              <span className={cn("relative block overflow-hidden bg-linen", wide ? "aspect-[16/9]" : "aspect-[4/3]")}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={
                    wide
                      ? "(min-width: 1280px) 560px, (min-width: 640px) 70vw, 100vw"
                      : "(min-width: 1280px) 280px, (min-width: 640px) 40vw, 100vw"
                  }
                  className={cn(
                    "object-cover",
                    photo.height > photo.width ? "object-[50%_25%]" : "object-center",
                    old && "contrast-95 sepia-35",
                  )}
                />
              </span>
            ) : (
              <Face memory={memory} wide={wide} />
            )}
          </span>
        </span>
        <span className="mt-3 block px-0.5">
          <span className="block font-display text-[1.375rem] leading-tight text-ink italic group-hover:text-forest">
            {memory.title}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
            {kind && (
              <span className="inline-flex items-center gap-1.5 text-walnut">
                <kind.Icon aria-hidden="true" className="size-4" strokeWidth={2} />
                {kind.label}
              </span>
            )}
            <span className="lining-nums">{formatWhen(memory.eventDate, memory.dateKnown)}</span>
            {privacy && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-linen px-2.5 py-0.5 text-sm font-medium text-walnut">
                <privacy.Icon aria-hidden="true" className="size-4" strokeWidth={2} />
                {privacy.words}
              </span>
            )}
          </span>
        </span>
      </Link>
      {/* Listen and the photo count, small, side by side on the print; each keeps a finger-sized place to press. */}
      <div className="pointer-events-none absolute top-4 right-4 flex gap-1.5 *:pointer-events-auto">
        {memory.voice && <Listen memory={memory} />}
        {count > 1 && (
          <button
            ref={opener}
            type="button"
            onClick={() => setViewing(true)}
            className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-forest-deep/80 px-3 text-sm font-medium text-ivory lining-nums after:absolute after:-inset-y-1.5 after:inset-x-0 backdrop-blur-sm transition duration-300 group-hover:-translate-y-0.75 hover:bg-forest-deep motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
          >
            <Images aria-hidden="true" className="size-4" strokeWidth={2} />
            {count}
            <span className="sr-only"> photos of {memory.title}: see them all</span>
          </button>
        )}
      </div>
      {viewing && (
        <PhotoViewer
          memory={memory}
          onClose={() => {
            setViewing(false);
            opener.current?.focus();
          }}
        />
      )}
    </div>
  );
}

/** The card's face for a memory without a photo. */
function Face({ memory, wide }: { memory: Memory; wide?: boolean }) {
  const shape = wide ? "aspect-[16/9]" : "aspect-[4/3]";
  const { Icon } = memoryKinds[memory.kind];
  const mark = <Icon aria-hidden="true" className="size-6 shrink-0 text-walnut" strokeWidth={1.5} />;

  if (memory.video) {
    return (
      <span className={cn("relative block overflow-hidden bg-forest-deep", shape)}>
        <video
          src={`${memory.video.src}#t=0.5`}
          preload="metadata"
          muted
          playsInline
          aria-hidden="true"
          className="size-full object-cover"
        />
        <span className="absolute inset-0 grid place-items-center bg-forest-deep/20">
          <span className="grid size-14 place-items-center rounded-full bg-paper/90 text-forest shadow-lifted">
            <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />
          </span>
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-forest-deep/80 px-2.5 py-0.5 text-sm font-medium text-ivory lining-nums">
          {minutes(memory.video.seconds)}
        </span>
      </span>
    );
  }

  if (memory.voice) {
    return (
      <span className={cn("flex flex-col justify-end gap-4 bg-forest px-5 pt-4 pb-5 text-on-forest", shape)}>
        <Wave seed={memory.id} />
        <span className="font-display text-lg leading-snug text-on-forest-soft italic">
          {getPerson(memory.people[0])?.firstName}’s voice · {minutes(memory.voice.seconds)}
        </span>
      </span>
    );
  }

  if (memory.recipe) {
    return (
      <span className={cn("flex flex-col gap-2 border-t-4 border-gold/60 bg-ivory px-5 pt-3.5 pb-4", shape)}>
        <span className="flex items-center justify-between gap-3">
          {mark}
          {memory.recipe.serves && (
            <span className="truncate text-sm text-ink-soft">
              Serves {memory.recipe.serves[0].toLowerCase() + memory.recipe.serves.slice(1)}
            </span>
          )}
        </span>
        <span className="grid gap-0.5 overflow-hidden">
          {memory.recipe.ingredients.slice(0, 4).map((item) => (
            <span key={item} className="truncate font-hand text-lg leading-snug text-ink">
              {item}
            </span>
          ))}
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex flex-col justify-between gap-3 bg-ivory px-5 pt-4 pb-5",
        memory.kind === "diary" && "ruled pl-9",
        shape,
      )}
    >
      {mark}
      <span className="line-clamp-4 font-hand text-xl leading-[1.75rem] text-ink">{memory.text}</span>
    </span>
  );
}

/**
 * A recording drawn as the shape of a voice: the same shape each time for the same memory.
 * Given how much has been played, that part is drawn in gold, as a player's progress.
 */
export function Wave({
  seed,
  bars = 48,
  played,
  className = "h-14",
}: {
  seed: string;
  bars?: number;
  played?: number;
  className?: string;
}) {
  const start = [...seed].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return (
    <span
      aria-hidden="true"
      className={cn("flex min-w-0 items-center justify-between gap-[2px] sm:gap-[3px]", className)}
    >
      {Array.from({ length: bars }, (_, i) => {
        const height = 0.2 + 0.8 * Math.abs(Math.sin(start + i * 0.7) * Math.cos(i * 0.31 + start));
        const tone = played === undefined ? "bg-sage" : i / bars < played ? "bg-on-forest-gold" : "bg-sage/40";
        return (
          <span
            key={i}
            className={cn("max-w-[3px] min-w-px flex-1 rounded-full transition-colors", tone)}
            style={{ height: `${Math.round(height * 100)}%` }}
          />
        );
      })}
    </span>
  );
}

/** Plays a recorded voice from the card, without opening the memory. */
function Listen({ memory }: { memory: Memory }) {
  const sound = useStopOnLeave<HTMLAudioElement>();
  const [playing, setPlaying] = useState(false);
  const voice = memory.voice!;
  return (
    <>
      <button
        type="button"
        onClick={() => (playing ? sound.current?.pause() : sound.current?.play())}
        className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-paper/95 px-3 text-sm font-medium text-forest lining-nums after:absolute after:-inset-y-1.5 after:inset-x-0 shadow-soft transition duration-300 group-hover:-translate-y-0.75 hover:bg-paper motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
      >
        {playing ? (
          <Pause aria-hidden="true" className="size-4 fill-current" />
        ) : (
          <Play aria-hidden="true" className="size-4 fill-current" />
        )}
        {playing ? "Pause" : "Listen"}
        <span className="sr-only"> to {memory.title}</span>
      </button>
      <audio
        ref={sound}
        src={voice.src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </>
  );
}
