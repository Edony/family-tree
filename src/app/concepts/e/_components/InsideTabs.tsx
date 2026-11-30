"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, House, TreeDeciduous } from "lucide-react";
import { conceptHref, parseConceptPath } from "@/config/concepts";
import type { PageId } from "@/config/concepts";

const tabs: { id: PageId; label: string; Icon: typeof House }[] = [
  { id: "home", label: "Home", Icon: House },
  { id: "timeline", label: "Timeline", Icon: Clock },
  { id: "tree", label: "Family tree", Icon: TreeDeciduous },
];

function useCurrent(): PageId | null {
  const pathname = usePathname();
  return parseConceptPath(pathname)?.page ?? null;
}

/** Tabs in the top bar, on wider screens: plain words, the active one on a short gold thread. */
export function TopTabs({ current }: { current?: PageId | null }) {
  return (
    <nav aria-label="Family space" className="hidden items-center gap-8 md:flex">
      {tabs.map(({ id, label }) => {
        const active = id === current;
        return (
          <Link
            key={id}
            href={conceptHref("e", id)}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex min-h-[64px] items-center text-[16px] font-semibold transition-colors ${
              active ? "text-e-gold-soft" : "text-e-linen/70 hover:text-e-linen"
            }`}
          >
            {label}
            <span
              aria-hidden
              className={`absolute inset-x-0 bottom-3 h-[2px] rounded-full bg-e-gold-soft transition-transform duration-300 ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}

/** Tabs along the bottom of the screen, on the phone. */
export function BottomTabs({ current }: { current?: PageId | null }) {
  return (
    <nav
      aria-label="Family space"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-e-moss bg-e-forest pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {tabs.map(({ id, label, Icon }) => {
          const active = id === current;
          return (
            <li key={id}>
              <Link
                href={conceptHref("e", id)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[62px] flex-col items-center justify-center gap-1 text-[13px] font-semibold ${
                  active ? "text-e-gold-soft" : "text-e-linen/65"
                }`}
              >
                <Icon aria-hidden className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function LiveTopTabs() {
  return <TopTabs current={useCurrent()} />;
}

export function LiveBottomTabs() {
  return <BottomTabs current={useCurrent()} />;
}
