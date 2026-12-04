"use client";

import { useSearchParams } from "next/navigation";

/** The question a member chose on Home, which becomes the title of the memory they write. */
export function AskedTitle() {
  const title = useSearchParams().get("title")?.trim().slice(0, 120);
  if (!title) return null;
  return <p className="max-w-[22em] font-display text-3xl leading-tight text-balance text-forest">“{title}”</p>;
}
