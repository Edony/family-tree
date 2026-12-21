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
 * there is only one kind to show; a kind with no letters in it is left out.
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
    <div className="mt-6 sm:flex sm:justify-end">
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
