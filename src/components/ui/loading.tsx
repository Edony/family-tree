import { cn } from "@/lib/cn";

/** Small, takes the colour of the text around it. For inside buttons. */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn("size-5 shrink-0 animate-spin", className)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** For a page or a panel: tree rings growing outwards. Always says what is being waited for. */
export function Loading({ label, className }: { label: string; className?: string }) {
  return (
    <div role="status" className={cn("grid justify-items-center gap-5 py-10 text-center", className)}>
      <svg viewBox="0 0 64 64" fill="none" strokeWidth="2" aria-hidden="true" className="size-16">
        {[6, 13, 20, 27].map((r, i) => (
          <circle
            key={r}
            cx="32"
            cy="32"
            r={r}
            className={cn("animate-ring", i % 2 ? "stroke-gold" : "stroke-forest")}
            style={{ animationDelay: `${i * 0.22}s` }}
          />
        ))}
      </svg>
      <p className="text-ink-soft">{label}</p>
    </div>
  );
}

/** One grey-cream block standing in for something that is on its way. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block animate-skeleton rounded-md bg-linen", className)} />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <span className={cn("grid gap-3", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-5", i === lines - 1 && lines > 1 && "w-3/5")} />
      ))}
    </span>
  );
}

/** The same shape as a memory card, so nothing jumps when the real one arrives. */
export function MemoryCardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-lg border border-line bg-paper">
      <Skeleton className="aspect-4/3 rounded-none" />
      <div className="grid gap-4 p-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-2/5" />
        <SkeletonText lines={2} />
      </div>
    </div>
  );
}
