import { Suspense } from "react";
import { Photo } from "@/components/Photo";
import { currentUser } from "@/lib/memories";
import { BottomTabs, LiveBottomTabs, LiveTopTabs, TopTabs } from "../_components/InsideTabs";
import { Wordmark } from "../_components/ui";

/**
 * The family space, once you are inside: one quiet forest green bar with the
 * wordmark, the two tabs and your photo. On the phone the tabs sit at the
 * bottom of the screen instead.
 */
export default function InsideLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100svh-var(--proto-bar))] bg-e-cream pb-[62px] md:pb-0">
      <header className="sticky top-[var(--proto-bar)] z-40 bg-e-forest text-e-linen">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-10">
          <Wordmark />
          <Suspense fallback={<TopTabs />}>
            <LiveTopTabs />
          </Suspense>
          <span className="flex items-center gap-3">
            <span className="hidden text-[15px] text-e-linen/75 sm:inline">{currentUser.firstName}</span>
            <span className="block h-9 w-9 overflow-hidden rounded-full ring-2 ring-e-gold-soft/50">
              <Photo id={currentUser.photo} sizes="36px" className="h-full w-full object-cover" />
            </span>
          </span>
        </div>
      </header>
      {children}
      <Suspense fallback={<BottomTabs />}>
        <LiveBottomTabs />
      </Suspense>
    </div>
  );
}
