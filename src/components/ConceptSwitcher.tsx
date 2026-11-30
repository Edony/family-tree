"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { conceptHasPage, conceptHref, conceptPages, concepts, parseConceptPath } from "@/config/concepts";
import type { PageId } from "@/config/concepts";

/**
 * The small fixed bar at the top of every concept page. It is a review tool,
 * not part of any design: switch concept while staying on the same page type,
 * or jump to another page type inside the current concept.
 */
export function ConceptSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const current = parseConceptPath(pathname);
  if (!current) return null;
  const pages = conceptPages(current.concept);

  return (
    <div className="fixed inset-x-0 top-0 z-[100] flex h-[var(--proto-bar)] items-center gap-3 bg-neutral-950 px-3 font-sans text-[13px] text-neutral-300 sm:px-4">
      <Link
        href="/"
        className="shrink-0 rounded px-2 py-1.5 font-medium text-neutral-400 hover:bg-white/10 hover:text-white"
        title="Back to the overview of all concepts"
      >
        <span aria-hidden>&larr;</span>
        <span className="ml-1.5 hidden sm:inline">All concepts</span>
      </Link>

      <nav aria-label="Switch concept" className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 p-1">
        {concepts.map((concept) => {
          const active = concept.id === current.concept;
          return (
            <Link
              key={concept.id}
              href={
                conceptHasPage(concept.id, current.page)
                  ? `/concepts/${concept.id}${current.rest}`
                  : conceptHref(concept.id)
              }
              aria-current={active ? "page" : undefined}
              title={`Concept ${concept.letter}: ${concept.name}`}
              className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                active ? "bg-white text-neutral-950" : "text-neutral-300 hover:bg-white/15 hover:text-white"
              }`}
            >
              {concept.letter}
              <span className="ml-1.5 hidden font-medium lg:inline">{concept.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Page type: links on wide screens, a native select on the phone */}
      <nav aria-label="Switch page" className="ml-auto hidden items-center gap-1 md:flex">
        {pages.map((page) => {
          const active = page.id === current.page;
          return (
            <Link
              key={page.id}
              href={conceptHref(current.concept, page.id)}
              aria-current={active ? "page" : undefined}
              className={`rounded px-2.5 py-1.5 transition-colors ${
                active ? "bg-white/15 text-white" : "hover:bg-white/10 hover:text-white"
              }`}
            >
              {page.label}
            </Link>
          );
        })}
      </nav>
      <label className="ml-auto md:hidden">
        <span className="sr-only">Switch page</span>
        <select
          value={current.page}
          onChange={(event) => router.push(conceptHref(current.concept, event.target.value as PageId))}
          className="h-8 rounded-full border border-white/20 bg-neutral-900 px-3 text-[13px] text-white"
        >
          {pages.map((page) => (
            <option key={page.id} value={page.id}>
              {page.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
