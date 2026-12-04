"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

/** Shows Home as a brand new family sees it when the address ends in ?empty=1. Only while there is no back end. */
export function NewFamilySwitch({ full, empty }: { full: ReactNode; empty: ReactNode }) {
  return useSearchParams().get("empty") === "1" ? empty : full;
}
