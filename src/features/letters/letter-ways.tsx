"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/ui";
import { fullName } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { LETTERS, openHref, useLetters } from "./letters";

/** Back to all the letters, above a letter that was left for this member. */
export function BackToLetters() {
  return (
    <Link
      href={LETTERS}
      className="-ml-2 inline-flex min-h-tap items-center gap-2 justify-self-start rounded-full px-2 text-lg text-ink-soft transition-colors hover:text-forest"
    >
      <ArrowLeft aria-hidden="true" className="size-5" />
      Letters for you
    </Link>
  );
}

function Next({ id }: { id: string }) {
  const next = useLetters().waiting.find((letter) => letter.id !== id);
  if (!next) return null;
  return (
    <nav aria-label="Another letter for you" className="border-t border-line pt-10">
      <Link
        href={openHref(next)}
        className="group flex items-center gap-4 rounded-sm bg-paper p-4 pr-5 shadow-soft ring-1 ring-gold/25 transition hover:-translate-y-0.5 hover:ring-gold motion-reduce:hover:translate-y-0 sm:max-w-md"
      >
        <Avatar
          name={fullName(next.by)}
          photo={next.by.photo}
          size="md"
          decorative
          className={cn(next.afterPassing && "grayscale")}
        />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="text-ink-soft">Still waiting for you</span>
          <span className="font-display text-xl leading-snug text-ink group-hover:text-forest">
            A letter from {next.by.firstName}
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-ink-soft" />
      </Link>
    </nav>
  );
}

/** Under a letter just read: the next one still waiting, when there is one. */
export function NextLetter({ id }: { id: string }) {
  return (
    <Suspense>
      <Next id={id} />
    </Suspense>
  );
}
