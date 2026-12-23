"use client";

import { Archive, CalendarDays, Images, Lock, Plus, UserRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ButtonLink, Loading, Pager, usePageInAddress, type Choice } from "@/components/ui";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { FilterButton } from "./filter-button";
import { VaultCard } from "./vault-card";
import {
  VAULT,
  choicesFrom,
  filtered,
  isView,
  noFilters,
  typeChoices,
  useVault,
  views,
  type Filters,
  type View,
} from "./vault-data";

/**
 * The Memory vault: a member's own drawer in the family home. Everything they have added, including what
 * nobody else can see yet, in five views, with filters, and what can be done with each memory.
 */
export function VaultPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 lg:px-14 lg:pt-12">
      <Suspense
        fallback={
          <>
            <Heading />
            <Loading label="Opening your vault" className="mt-10" />
          </>
        }
      >
        <Vault />
      </Suspense>
    </div>
  );
}

/** The name of the page, and a quiet word that nobody else sees it. */
function Heading() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 className="font-display text-4xl leading-tight font-light text-forest sm:text-[2.75rem]">Memory vault</h1>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-linen px-3 py-1 text-sm text-ink-soft">
        <Lock aria-hidden="true" className="size-3.5 text-walnut" strokeWidth={2} />
        Only you
        <span className="sr-only">can see this page</span>
      </span>
    </div>
  );
}

const emptyWords: Record<View, string> = {
  all: "Nothing here yet. Everything you add is kept here, whoever you share it with.",
  private: "Nothing kept just for you yet. Choose “Only me” when you add a memory, and only you will see it.",
  drafts: "No drafts. When you start a memory and keep it for later, it waits here.",
  waiting: "Nothing is waiting. A memory can be kept for a day you choose, or for after you are gone.",
  shared: "Nothing shared with the family yet.",
};

function Vault() {
  const asked = useSearchParams().get("show");
  const router = useRouter();
  const view: View = isView(asked) ? asked : "all";
  const { today, shown } = useVault();
  const [chosen, setFilters] = useState<Filters>(noFilters);
  const inView = shown(view);
  const { people, years } = choicesFrom(inView);
  // Someone or a year chosen in another view, and not in this one, does not count here.
  const offered = (choices: Choice[], value: string) => (choices.some((each) => each.value === value) ? value : "");
  const filters = { ...chosen, person: offered(people, chosen.person), year: offered(years, chosen.year) };
  const list = filtered(inView, filters);
  // Nine at a time: three rows of three.
  const { shown: onPage, pager } = usePageInAddress(list, 9);
  // A new filter starts again from the first page.
  const set = (part: Partial<Filters>) => {
    setFilters((now) => ({ ...now, ...part }));
    if (pager.page > 1) pager.go(1);
  };
  const filtering = Object.values(filters).some(Boolean);
  const query = new URLSearchParams();
  if (view !== "all") query.set("show", view);
  if (pager.page > 1) query.set("page", String(pager.page));
  const here = query.size ? `${VAULT}?${query}` : VAULT;
  const viewChoices = views.map(({ id, label }) => ({
    value: id,
    label: id === "all" ? "All memories" : label,
  }));

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <Heading />
        <div className="grid w-full grid-cols-2 gap-2.5 sm:ml-auto sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end">
          {filtering && (
            <button
              type="button"
              onClick={() => {
                setFilters(noFilters);
                if (pager.page > 1) pager.go(1);
              }}
              className="order-last col-span-2 min-h-12 cursor-pointer justify-self-start px-2 text-forest underline decoration-gold decoration-2 underline-offset-6 hover:decoration-forest sm:order-first"
            >
              Clear
            </button>
          )}
          <FilterButton
            label="Show"
            icon={Archive}
            className={inView.length > 0 ? undefined : "col-span-2"}
            options={viewChoices}
            value={view}
            onChange={(next) => router.replace(next === "all" ? VAULT : `${VAULT}?show=${next}`, { scroll: false })}
          />
          {inView.length > 0 && (
            <>
              <FilterButton
                label="Kind"
                icon={Images}
                options={typeChoices}
                value={filters.type}
                onChange={(type) => set({ type })}
              />
              <FilterButton
                label="Person"
                icon={UserRound}
                options={people}
                value={filters.person}
                onChange={(person) => set({ person })}
              />
              <FilterButton
                label="Year"
                icon={CalendarDays}
                options={years}
                value={filters.year}
                onChange={(year) => set({ year })}
              />
            </>
          )}
        </div>
      </div>

      {list.length > 0 ? (
        <>
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {onPage.map((memory) => (
              <li key={memory.id}>
                <VaultCard memory={memory} draft={view === "drafts"} today={today} back={here} />
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Pager {...pager} bare />
          </div>
        </>
      ) : inView.length > 0 ? (
        <p className="mt-8 text-ink-soft">Nothing here matches these filters.</p>
      ) : (
        <div className="mt-10 grid justify-items-start gap-4 rounded-xl border-2 border-dashed border-line bg-paper/60 px-6 py-7 sm:px-8">
          <p className="max-w-[30em] text-pretty text-ink-soft">{emptyWords[view]}</p>
          {(view === "all" || view === "drafts") && (
            <ButtonLink href={ADD_MEMORY} icon={<Plus aria-hidden="true" strokeWidth={2.25} />}>
              Add a memory
            </ButtonLink>
          )}
        </div>
      )}
    </>
  );
}
