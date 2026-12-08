"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatWhen } from "@/lib/dates";

const round =
  "grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border border-gold/55 text-ivory transition-colors hover:bg-gold/20 disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent [&_svg]:size-6";

/**
 * All the photos of one memory, large, on the deep green of the concept's photo view.
 * Arrows, the arrow keys, a swipe on a phone or a tap on a small photo move between them; Escape closes.
 */
export function PhotoViewer({
  memory,
  onClose,
  start = 0,
  onMemory = false,
}: {
  memory: Memory;
  onClose: () => void;
  start?: number;
  /** Opened on the memory's own page, so there is no "Open the memory". */
  onMemory?: boolean;
}) {
  const photos = memory.photo ? [memory.photo, ...(memory.photos ?? [])] : [];
  const [at, setAt] = useState(start);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  const id = useId();
  const old = Number(memory.eventDate.slice(0, 4)) < 1990;

  // Shown while it is mounted: the card mounts it on a tap and removes it when it closes.
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const go = (to: number) => setAt(Math.min(photos.length - 1, Math.max(0, to)));
  const photo = photos[at];
  if (!photo) return null;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(at - 1);
        if (event.key === "ArrowRight") go(at + 1);
      }}
      className="m-0 h-dvh max-h-none w-dvw max-w-none bg-forest-deep/90 text-on-forest backdrop:bg-forest-deep/90 open:animate-rise"
    >
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-4 px-4 pt-4 pb-5 sm:gap-6 sm:px-8 sm:pt-6 sm:pb-7">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight text-ivory">
              {memory.title}
            </h2>
            <p className="mt-1 text-on-forest-soft lining-nums">
              {formatWhen(memory.eventDate, memory.dateKnown)}
              <span aria-hidden="true"> · </span>
              <span aria-live="polite">
                {at + 1} of {photos.length}
              </span>
            </p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} className={round}>
            <X aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </header>

        <div className="flex min-h-0 items-center justify-center gap-6">
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className={cn(round, "max-sm:hidden")}>
            <ChevronLeft aria-hidden="true" />
            <span className="sr-only">Previous photo</span>
          </button>
          <figure
            className="flex h-full min-h-0 min-w-0 flex-1 touch-pan-y items-center justify-center"
            onPointerDown={(event) => {
              swipe.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (swipe.current === null) return;
              const moved = event.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(moved) > 50) go(at + (moved < 0 ? 1 : -1));
            }}
          >
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(min-width: 640px) 80vw, 100vw"
              unoptimized={photo.src.startsWith("blob:")}
              className={cn(
                "max-h-full w-auto max-w-full motion-safe:animate-[photo-in_0.3s_ease-out] bg-paper object-contain p-2 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)] select-none sm:p-3",
                old && "contrast-95 sepia-35",
              )}
              draggable={false}
            />
          </figure>
          <button
            type="button"
            onClick={() => go(at + 1)}
            disabled={at === photos.length - 1}
            className={cn(round, "max-sm:hidden")}
          >
            <ChevronRight aria-hidden="true" />
            <span className="sr-only">Next photo</span>
          </button>
        </div>

        <footer className="grid justify-items-center gap-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className={cn(round, "sm:hidden")}>
              <ChevronLeft aria-hidden="true" />
              <span className="sr-only">Previous photo</span>
            </button>
            <ul className="flex max-w-[calc(100vw-9rem)] gap-2 relative overflow-x-auto p-1 sm:max-w-full">
              {photos.map((thumb, i) => (
                <li key={thumb.src}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === at ? "true" : undefined}
                    className="relative block size-14 cursor-pointer overflow-hidden rounded-sm opacity-55 ring-2 ring-transparent transition hover:opacity-90 aria-[current]:opacity-100 aria-[current]:ring-gold sm:size-16"
                  >
                    <Image
                      src={thumb.src}
                      alt=""
                      fill
                      sizes="128px"
                      unoptimized={thumb.src.startsWith("blob:")}
                      className="object-cover"
                    />
                    <span className="sr-only">
                      Photo {i + 1} of {photos.length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => go(at + 1)}
              disabled={at === photos.length - 1}
              className={cn(round, "sm:hidden")}
            >
              <ChevronRight aria-hidden="true" />
              <span className="sr-only">Next photo</span>
            </button>
          </div>
          {!onMemory && (
            <Link
              href={`/memories/${memory.id}`}
              className="inline-flex min-h-tap items-center font-medium text-ivory underline decoration-gold underline-offset-6 hover:decoration-ivory"
            >
              Open the memory
            </Link>
          )}
        </footer>
      </div>
    </dialog>
  );
}
