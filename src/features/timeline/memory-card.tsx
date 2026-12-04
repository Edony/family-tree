"use client";

import { Feather, Hourglass, Images, Lock, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate, formatWhen } from "@/lib/dates";
import { isSealed } from "@/lib/memories";
import { PhotoViewer } from "./photo-viewer";

/** Photos from before 1990 keep the warmth of an old print, as in the concept. */
const OLD = 1990;

/** One of the prints under the top one, when a memory has several photos. */
const print = "absolute inset-0 -z-10 bg-paper shadow-soft ring-1 ring-gold/25";

/** Said on a memory the whole family cannot see, or could not until a day came. */
function privacyBadge(memory: Memory) {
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
 * A memory without a photo shows the first lines of its words instead. The rest of the card opens the Memory page.
 */
export function MemoryCard({ memory, wide }: { memory: Memory; wide?: boolean }) {
  const old = Number(memory.eventDate.slice(0, 4)) < OLD;
  const photo = memory.photo;
  const KindIcon = memory.kind === "letter" ? Mail : Feather;
  const privacy = privacyBadge(memory);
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
              <span
                className={cn(
                  "flex flex-col justify-between gap-3 bg-ivory px-5 pt-4 pb-5",
                  wide ? "aspect-[16/9]" : "aspect-[4/3]",
                )}
              >
                <KindIcon aria-hidden="true" className="size-6 shrink-0 text-walnut" strokeWidth={1.5} />
                <span className="line-clamp-4 font-hand text-xl leading-snug text-ink">{memory.text}</span>
              </span>
            )}
          </span>
        </span>
        <span className="mt-3 block px-0.5">
          <span className="block font-display text-[1.375rem] leading-tight text-ink italic group-hover:text-forest">
            {memory.title}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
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
      {count > 1 && (
        <button
          ref={opener}
          type="button"
          onClick={() => setViewing(true)}
          className="absolute top-5 right-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-forest-deep/80 px-4 text-base font-medium text-ivory lining-nums backdrop-blur-sm transition duration-300 group-hover:-translate-y-0.75 hover:bg-forest-deep motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
        >
          <Images aria-hidden="true" className="size-5" strokeWidth={2} />
          {count} photos
          <span className="sr-only"> of {memory.title}: see them all</span>
        </button>
      )}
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
