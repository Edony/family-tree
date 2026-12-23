"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Shows a long list a page at a time. A new search, filter or order (`key`) starts again from the first page.
 */
export function usePages<T>(rows: T[], size: number, key: string) {
  const [at, setAt] = useState({ page: 1, key });
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = at.key === key ? Math.min(at.page, pages) : 1;
  return {
    shown: rows.slice((page - 1) * size, page * size),
    pager: { page, pages, size, total: rows.length, go: (next: number) => setAt({ page: next, key }) },
  };
}

/** The pages under a list or a table: where in the list this is, and the way to the others. Nothing with a single page. */
export function Pager({
  page,
  pages,
  size,
  total,
  go,
  noun,
  bare = false,
}: {
  page: number;
  pages: number;
  size: number;
  total: number;
  go: (page: number) => void;
  /** What the list holds, such as "people". Given, it says where in the list this is: "1–25 of 80 people". */
  noun?: string;
  /** Under a list that isn't in a box: no line above */
  bare?: boolean;
}) {
  if (pages < 2) return null;
  // Bigger on a phone, for a finger.
  const step = "grid size-8 max-sm:size-12 cursor-pointer place-items-center rounded-full text-sm transition-colors";
  return (
    <nav
      aria-label="Pages"
      className={cn(
        "flex flex-wrap items-center gap-x-6 gap-y-2 py-2",
        noun ? "justify-between" : "justify-center",
        bare ? "px-1" : "border-t border-line px-4",
      )}
    >
      {noun && (
        <p className="text-sm text-ink-soft lining-nums">
          {(page - 1) * size + 1}–{Math.min(page * size, total)} of {total} {noun}
        </p>
      )}
      <ul className="flex flex-wrap items-center gap-1 max-sm:gap-0">
        <li>
          <button
            type="button"
            disabled={page === 1}
            onClick={() => go(page - 1)}
            className={cn(
              step,
              "text-forest hover:bg-linen disabled:cursor-default disabled:text-ink-faint disabled:hover:bg-transparent",
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            <span className="sr-only">Page before</span>
          </button>
        </li>
        {Array.from({ length: pages }, (_, at) => at + 1).map((number) => (
          <li key={number}>
            <button
              type="button"
              aria-current={number === page ? "page" : undefined}
              onClick={() => go(number)}
              className={cn(
                step,
                "lining-nums",
                number === page ? "bg-forest font-semibold text-on-forest" : "text-ink hover:bg-linen",
              )}
            >
              <span className="sr-only">Page </span>
              {number}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            disabled={page === pages}
            onClick={() => go(page + 1)}
            className={cn(
              step,
              "text-forest hover:bg-linen disabled:cursor-default disabled:text-ink-faint disabled:hover:bg-transparent",
            )}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
            <span className="sr-only">Next page</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

/**
 * The same, with the page kept in the address (?page=2), so the way back from what was opened returns to it.
 * A new page starts at the top of the screen. Needs a Suspense boundary above it, as useSearchParams does.
 */
export function usePageInAddress<T>(rows: T[], size: number) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(1, Number(params.get("page")) || 1), pages);
  function go(next: number) {
    const query = new URLSearchParams(params);
    if (next > 1) query.set("page", String(next));
    else query.delete("page");
    const search = query.toString();
    router.replace(search ? `${path}?${search}` : path, { scroll: false });
    window.scrollTo({ top: 0 });
  }
  return {
    shown: rows.slice((page - 1) * size, page * size),
    pager: { page, pages, size, total: rows.length, go },
  };
}
