"use client";

import { ChevronRight, Mail } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/ui";
import { fullName } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { LETTERS, openHref, useLetters } from "./letters";

function Line({ className }: { className?: string }) {
  const { waiting } = useLetters();
  if (!waiting.length) return null;
  const [first] = waiting;
  const one = waiting.length === 1;
  return (
    <div className={className}>
      <Link
        href={one ? openHref(first) : LETTERS}
        className="group flex min-h-tap items-center gap-4 rounded-sm bg-paper px-4 py-3 shadow-soft ring-1 ring-gold/30 transition-colors hover:ring-gold/70 sm:px-5"
      >
        {one ? (
          <Avatar
            name={fullName(first.by)}
            photo={first.by.photo}
            size="sm"
            decorative
            className={cn(first.afterPassing && "grayscale")}
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/20 text-walnut"
          >
            <Mail className="size-5" />
          </span>
        )}
        <span className="min-w-0 flex-1 font-display text-lg leading-snug text-forest sm:text-xl">
          {one
            ? `A letter from ${first.by.firstName} is waiting for you`
            : `${waiting.length} letters are waiting for you`}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-5 shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}

/** One quiet line on Home, only while a letter waits: to it when there is one, to the letters when there are more. */
export function WaitingLine({ className }: { className?: string }) {
  return (
    <Suspense>
      <Line className={className} />
    </Suspense>
  );
}
