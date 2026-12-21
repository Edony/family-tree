"use client";

import { Mail } from "lucide-react";
import { FilterButton } from "@/features/vault/filter-button";

export interface Status {
  value: string;
  label: string;
  count: number;
}

/**
 * All letters, or only one kind: waiting, still to come, opened. The same filter as in the Memory vault. Hidden when
 * there is only one kind to show; a kind with no letters in it is left out. Put it first in a `relative` box.
 */
export function StatusMenu({
  statuses,
  value,
  onChange,
}: {
  statuses: Status[];
  value: string;
  onChange: (value: string) => void;
}) {
  const some = statuses.filter((status) => status.count > 0);
  if (some.length < 2) return null;
  return (
    // On a wider screen it sits beside the first heading, so it takes no row of its own.
    <div className="mb-5 sm:absolute sm:top-0 sm:right-0 sm:mb-0">
      <FilterButton
        label="Show"
        icon={Mail}
        options={[{ value: "all", label: "All letters" }, ...some]}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
