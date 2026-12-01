import Link from "next/link";
import { Suspense } from "react";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { currentUser } from "@/lib/memories";
import {
  BottomPlates,
  LiveBottomPlates,
  LiveTopPlates,
  TopPlates,
} from "../_components/InsidePlates";

/**
 * Inside the house: a quiet linen header ruled off with a fine double line,
 * like the top of a printed page, with the rooms in words only. On the phone
 * the rooms sit at the bottom of the screen.
 */
export default function InsideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100svh-var(--proto-bar))] bg-f-linen pb-[64px] text-f-ink md:pb-0">
      <header className="sticky top-[var(--proto-bar)] z-40 border-b-[3px] border-double border-[#8a5a2b]/35 bg-f-linen/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link
            href={conceptHref("f")}
            className="font-f-title text-[1.8rem] italic leading-none text-[#5b3a22]"
          >
            Family Tree
          </Link>
          <Suspense fallback={<TopPlates />}>
            <LiveTopPlates />
          </Suspense>
          <span className="flex items-center gap-3 border-[#8a5a2b]/25 md:border-l md:pl-6">
            <span className="hidden font-f-body text-[16px] italic text-f-ink-soft sm:inline">
              {currentUser.firstName}
            </span>
            <span className="block h-10 w-10 overflow-hidden rounded-full ring-1 ring-[#8a5a2b]/40 ring-offset-2 ring-offset-f-linen">
              <Photo
                id={currentUser.photo}
                sizes="40px"
                className="h-full w-full object-cover"
              />
            </span>
          </span>
        </div>
      </header>
      {children}
      <Suspense fallback={<BottomPlates />}>
        <LiveBottomPlates />
      </Suspense>
    </div>
  );
}
