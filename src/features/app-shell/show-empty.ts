"use client";

import { useSearchParams } from "next/navigation";

/**
 * True when the address ends in ?empty=1, to show a page as a brand new family sees it.
 * Only while there is no back end, so the client can see every empty page with the sample family.
 */
export function useShowEmpty(): boolean {
  return useSearchParams().get("empty") === "1";
}
