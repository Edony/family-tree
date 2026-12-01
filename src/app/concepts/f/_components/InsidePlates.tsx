"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { conceptHref, parseConceptPath } from "@/config/concepts";
import type { PageId } from "@/config/concepts";

const rooms: { id: PageId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "timeline", label: "Timeline" },
  { id: "tree", label: "Family tree" },
];

function useCurrent(): PageId | null {
  return parseConceptPath(usePathname())?.page ?? null;
}

/** One room, in words only. The room you are in is set in italic, with a small brass point under it. */
function Room({ id, label, active, phone }: { id: PageId; label: string; active: boolean; phone?: boolean }) {
  return (
    <Link
      href={conceptHref("f", id)}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center justify-center font-f-title leading-none transition-colors ${
        phone ? "min-h-[60px] text-[1.15rem]" : "min-h-[56px] px-4 text-[1.3rem]"
      } ${active ? "italic text-f-ink" : "text-f-ink-soft hover:text-f-ink"}`}
    >
      {label}
      <span
        aria-hidden
        className={`absolute left-1/2 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-f-brass transition-opacity duration-300 ${
          phone ? "bottom-2.5" : "bottom-2"
        } ${active ? "opacity-100" : "opacity-0"}`}
      />
    </Link>
  );
}

/** The rooms in the header, on wider screens, set apart by thin rules. */
export function TopPlates({ current }: { current?: PageId | null }) {
  return (
    <nav aria-label="Family house" className="hidden md:block">
      <ul className="flex items-center">
        {rooms.map((r, i) => (
          <li key={r.id} className="flex items-center">
            {i > 0 ? <span aria-hidden className="h-4 w-px bg-[#8a5a2b]/30" /> : null}
            <Room {...r} active={r.id === current} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The rooms along the bottom of the screen, on the phone. */
export function BottomPlates({ current }: { current?: PageId | null }) {
  return (
    <nav
      aria-label="Family house"
      className="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-double border-[#8a5a2b]/35 bg-f-linen/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-3">
        {rooms.map((r) => (
          <li key={r.id}>
            <Room {...r} active={r.id === current} phone />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LiveTopPlates() {
  return <TopPlates current={useCurrent()} />;
}

export function LiveBottomPlates() {
  return <BottomPlates current={useCurrent()} />;
}
