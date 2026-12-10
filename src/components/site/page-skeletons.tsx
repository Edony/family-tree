import { Loading, MemoryCardSkeleton, Skeleton, SkeletonText } from "@/components/ui/loading";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * What a page shows in the moment before it arrives: its own shape in soft blocks, so nothing jumps when it does.
 * Each says what is on its way to someone using a screen reader.
 */

const appPage = "mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 lg:px-14 lg:pt-14";

function Waiting({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

const title = "h-12 w-64 max-w-full rounded-lg sm:h-14 sm:w-80";

/** Home, the Timeline and the Vault: a title and memories as cards. */
export function CardsSkeleton({ label }: { label: string }) {
  return (
    <Waiting label={label} className={appPage}>
      <Skeleton className={title} />
      <Skeleton className="mt-4 h-6 w-72 max-w-full" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={cn(i > 0 && "max-sm:hidden", i > 1 && "max-lg:hidden")}>
            <MemoryCardSkeleton />
          </div>
        ))}
      </div>
    </Waiting>
  );
}

/** Family members: the tabs, and the portraits on the wall. */
export function MembersSkeleton() {
  return (
    <Waiting label="Finding your family" className={appPage}>
      <Skeleton className={title} />
      <Skeleton className="mt-8 h-12 w-56 rounded-full" />
      <div className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 sm:flex-col sm:gap-4">
            <Skeleton className="h-24 w-20 shrink-0 rounded-portrait sm:h-40 sm:w-32" />
            <span className="grid w-full gap-2 sm:justify-items-center">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-20" />
            </span>
          </div>
        ))}
      </div>
    </Waiting>
  );
}

/** A memory: the photo first, then its title and story. */
export function MemorySkeleton() {
  return (
    <Waiting label="Opening the memory" className={appPage}>
      <Skeleton className="h-5 w-24" />
      <Skeleton className="mt-6 aspect-[3/2] w-full max-w-4xl rounded-sm" />
      <Skeleton className="mt-8 h-12 w-3/4 max-w-xl rounded-lg" />
      <Skeleton className="mt-4 h-5 w-48" />
      <SkeletonText lines={4} className="mt-8 max-w-read" />
    </Waiting>
  );
}

/** The family tree takes the whole page, so it waits with the growing rings. */
export function TreeSkeleton() {
  return (
    <div className="grid h-[calc(100dvh-9rem)] place-items-center lg:h-dvh">
      <Loading label="Drawing your family tree" />
    </div>
  );
}

/** Notifications: one line for each. */
export function ListSkeleton({ label }: { label: string }) {
  return (
    <Waiting label={label} className={appPage}>
      <Skeleton className={title} />
      <div className="mt-10 grid max-w-3xl gap-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <span className="grid flex-1 gap-2">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-24" />
            </span>
          </div>
        ))}
      </div>
    </Waiting>
  );
}

/** An admin table: the title, the search and filters, and its rows. */
export function TableSkeleton({ label }: { label: string }) {
  return (
    <Waiting label={label}>
      <Skeleton className="h-11 w-48 rounded-lg" />
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Skeleton className="h-12 w-full rounded-full sm:w-80" />
        <Skeleton className="h-12 w-36 rounded-full" />
      </div>
      <div className="mt-6 grid gap-0.5 rounded-xl bg-paper p-1.5 ring-1 ring-line">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-3 py-3">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="ml-auto h-5 w-24 max-sm:hidden" />
            <Skeleton className="h-5 w-20 max-sm:hidden" />
          </div>
        ))}
      </div>
    </Waiting>
  );
}
