"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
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
 * Puts a table's rows in the order of the column last chosen: at first `newest`, a date, with the latest on top.
 * The first click on a column goes from the largest or the latest down, or from A to Z; the second turns it round.
 */
export function useSort<T, K extends string>(rows: T[], by: Record<K, (row: T) => Value>, newest: NoInfer<K>) {
  const [sort, setSort] = useState<Sort<K>>({ key: newest, ascending: false });
  const sorted = [...rows].sort((a, b) => {
    const x = by[sort.key](a);
    const y = by[sort.key](b);
    const order =
      typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), "en-GB", { sensitivity: "base" });
    return sort.ascending ? order : -order;
  });
  const choose = (key: K) =>
    setSort((now) => ({
      key,
      ascending: now.key === key ? !now.ascending : rows.length > 0 && typeof by[key](rows[0]) === "string",
    }));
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
  sort: Sort<K>;
  onSort: (column: K) => void;
  className?: string;
  children: ReactNode;
}) {
  const here = sort.key === column;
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
          "-mx-1.5 inline-flex min-h-8 max-sm:-my-2 max-sm:min-h-12 cursor-pointer items-center gap-1.5 rounded-md px-1.5 transition-colors hover:text-ink",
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

export { Pager, usePages } from "@/components/ui/pager";
