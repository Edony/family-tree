"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A table cell header, quiet. */
export const th = "px-4 py-3 text-left text-sm font-medium text-ink-soft";
export const td = "px-4 py-3 align-middle";
/** A row that opens its page wherever it is clicked. */
export const tr = "cursor-pointer transition-colors hover:bg-linen/60";

/**
 * Opens a row's page from a click anywhere in it. The name in it stays a link, for the keyboard and a new tab.
 * A click on something of its own (a link, a button, the menu, a dialog) or while choosing text is left alone.
 */
export function useRowOpen() {
  const router = useRouter();
  return (href: string) => (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("a, button, input, label, dialog, [data-menu]")) return;
    if (window.getSelection()?.toString()) return;
    router.push(href);
  };
}

/** The search above a table, as wide as there is room for beside its filters. */
export function SearchBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative min-w-0 flex-1 basis-72">
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-walnut"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        className="block min-h-tap w-full rounded-full border-2 border-line-strong bg-paper py-2 pr-4 pl-12 text-ink transition-colors placeholder:text-ink-faint hover:border-forest"
      />
    </label>
  );
}

/** "Clear", beside the filters while one is in use. */
export function ClearFilters({ onClear }: { onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="min-h-12 cursor-pointer px-2 text-forest underline decoration-gold decoration-2 underline-offset-6 hover:decoration-forest"
    >
      Clear
    </button>
  );
}

type Value = string | number;
export interface Sort<K extends string> {
  key: K;
  ascending: boolean;
}

/**
 * Puts a table's rows in the order of the column last chosen. The first click goes from small to large, or A to Z;
 * the second turns it round. Until a column is chosen, the rows keep the order they came in.
 */
export function useSort<T, K extends string>(rows: T[], by: Record<K, (row: T) => Value>) {
  const [sort, setSort] = useState<Sort<K> | null>(null);
  const sorted = sort
    ? [...rows].sort((a, b) => {
        const x = by[sort.key](a);
        const y = by[sort.key](b);
        const order =
          typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y), "en-GB", { sensitivity: "base" });
        return sort.ascending ? order : -order;
      })
    : rows;
  const choose = (key: K) =>
    setSort((now) => (now?.key === key ? { key, ascending: !now.ascending } : { key, ascending: true }));
  return { sorted, sort, choose };
}

/** A column header that sorts the table by its column, and says which way it is sorted. */
export function SortHeader<K extends string>({
  column,
  sort,
  onSort,
  className,
  children,
}: {
  column: K;
  sort: Sort<K> | null;
  onSort: (column: K) => void;
  className?: string;
  children: ReactNode;
}) {
  const here = sort?.key === column;
  const Icon = !here ? ChevronsUpDown : sort.ascending ? ArrowUp : ArrowDown;
  return (
    <th
      scope="col"
      aria-sort={here ? (sort.ascending ? "ascending" : "descending") : undefined}
      className={cn(th, className)}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "-mx-1.5 inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-1.5 transition-colors hover:text-ink",
          here && "text-forest",
        )}
      >
        {children}
        <Icon
          aria-hidden="true"
          strokeWidth={2}
          className={cn("size-4 shrink-0", here ? "text-forest" : "text-ink-faint")}
        />
      </button>
    </th>
  );
}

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

/** The pages under a table: where in the list this is, and the way to the others. Nothing with a single page. */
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
  /** What the list holds, such as "people" */
  noun: string;
  /** Under a list that isn't in a box: no line above */
  bare?: boolean;
}) {
  if (pages < 2) return null;
  const step = "grid size-10 cursor-pointer place-items-center rounded-full transition-colors";
  return (
    <nav
      aria-label="Pages"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5",
        bare ? "px-1" : "border-t border-line px-4",
      )}
    >
      <p className="text-sm text-ink-soft lining-nums">
        {(page - 1) * size + 1}–{Math.min(page * size, total)} of {total} {noun}
      </p>
      <ul className="flex items-center gap-1">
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
            <ChevronLeft aria-hidden="true" className="size-5" />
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
            <ChevronRight aria-hidden="true" className="size-5" />
            <span className="sr-only">Next page</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
