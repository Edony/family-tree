"use client";

import { Check, Search } from "lucide-react";
import { useId, useState } from "react";
import { Avatar, DateInput, Select, TextInput } from "@/components/ui";
import { currentPersonId, family, fullName } from "@/data/mock-family";
import type { DateKnown, Person } from "@/data/types";
import { cn } from "@/lib/cn";
import { dateInWords, type Draft, type Problems } from "./editor-state";

interface FieldsProps {
  draft: Draft;
  change: (part: Partial<Draft>) => void;
  problems: Problems;
  today: string;
}

const precisions: { key: DateKnown; words: string }[] = [
  { key: "day", words: "On a day" },
  { key: "month", words: "In a month" },
  { key: "year", words: "In a year" },
  { key: "around", words: "Around a year" },
];

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((label, i) => ({ value: String(i + 1), label }));

/** A row of large choices, one of which is always chosen. */
export function Choices<T extends string>({
  name,
  options,
  value,
  onChange,
  className,
}: {
  name: string;
  options: { key: T; words: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map(({ key, words }) => (
        <label
          key={key}
          className={cn(
            "inline-flex min-h-tap cursor-pointer items-center gap-2 rounded-full border-2 px-5 font-medium transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest",
            value === key
              ? "border-forest bg-forest text-on-forest"
              : "border-line-strong bg-paper text-ink hover:border-forest",
          )}
        >
          <input
            type="radio"
            name={name}
            value={key}
            checked={value === key}
            onChange={() => onChange(key)}
            className="sr-only"
          />
          {value === key && <Check aria-hidden="true" className="size-4.5" strokeWidth={2.5} />}
          {words}
        </label>
      ))}
    </div>
  );
}

/** When it happened, told only as far as it is known: a day, a month, a year, or a guess at the year. */
export function WhenField({ draft, change, problems, today }: FieldsProps) {
  const id = useId();
  const words = dateInWords(draft);
  const year = (label: string, hint?: string) => (
    <TextInput
      label={label}
      hint={hint}
      name="year"
      inputMode="numeric"
      autoComplete="off"
      maxLength={4}
      placeholder="1975"
      className="w-full max-w-48"
      value={draft.year}
      error={problems.year}
      onChange={(event) => change({ year: event.target.value.replace(/\D/g, "") })}
    />
  );
  return (
    <fieldset className="grid gap-5">
      <legend className="mb-4 font-display text-2xl text-ink">When did it happen?</legend>
      <Choices
        name={`${id}-known`}
        options={precisions}
        value={draft.dateKnown}
        onChange={(dateKnown) => {
          // A day already chosen still tells the month and the year.
          const fromDay = draft.day
            ? { year: draft.day.slice(0, 4), month: String(Number(draft.day.slice(5, 7))) }
            : {};
          change({ dateKnown, ...(draft.dateKnown === "day" ? fromDay : {}) });
        }}
      />
      <div className="flex flex-wrap items-start gap-4">
        {draft.dateKnown === "day" && (
          <DateInput
            label="The day"
            name="day"
            max={today}
            className="w-full max-w-80"
            value={draft.day}
            error={problems.day}
            onChange={(day) => change({ day })}
          />
        )}
        {draft.dateKnown === "month" && (
          <>
            <Select
              label="Month"
              options={months}
              className="w-full max-w-64"
              value={draft.month}
              onChange={(month) => change({ month })}
            />
            {year("Year")}
          </>
        )}
        {draft.dateKnown === "year" && year("Year")}
        {draft.dateKnown === "around" && year("Roughly which year", "A good guess is enough.")}
      </div>
      {words && (
        <p className="text-ink-soft">
          It will read: <span className="font-display text-[1.375rem] text-forest italic lining-nums">{words}</span>
        </p>
      )}
    </fieldset>
  );
}

/** Places already written on the family's memories, offered as they type. */
const knownPlaces = [...new Set(family.memories.map((memory) => memory.place).filter(Boolean))] as string[];

export function PlaceField({ draft, change }: Pick<FieldsProps, "draft" | "change">) {
  const id = useId();
  return (
    <>
      <TextInput
        label="Where it happened"
        name="place"
        optional
        maxLength={80}
        autoComplete="off"
        list={`${id}-places`}
        hint="A town, a house, a beach. Whatever the family calls it."
        className="max-w-xl"
        value={draft.place}
        onChange={(event) => change({ place: event.target.value })}
      />
      <datalist id={`${id}-places`}>
        {knownPlaces.map((place) => (
          <option key={place} value={place} />
        ))}
      </datalist>
    </>
  );
}

/** Faces to tap. Used for who is in a memory and for who a sealed memory is for. */
export function PeoplePicker({
  label,
  hint,
  people,
  chosen,
  onChange,
  error,
  big,
}: {
  /** A heading of its own on the page, rather than a field's label */
  big?: boolean;
  label: string;
  hint?: string;
  people: Person[];
  chosen: string[];
  onChange: (chosen: string[]) => void;
  error?: string;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const shown = people.filter((person) => fullName(person).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <fieldset className="grid gap-3" aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <legend className={cn("mb-1 text-ink", big ? "font-display text-2xl" : "font-medium")}>{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {people.length > 12 && (
        <label className="relative block max-w-sm">
          <span className="sr-only">Find someone</span>
          <Search aria-hidden="true" className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-walnut" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find someone"
            className="block min-h-tap w-full rounded-full border-2 border-line-strong bg-paper pr-4 pl-11 hover:border-forest"
          />
        </label>
      )}
      <ul className="flex flex-wrap gap-2.5">
        {shown.map((person) => {
          const on = chosen.includes(person.id);
          return (
            <li key={person.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onChange(on ? chosen.filter((id) => id !== person.id) : [...chosen, person.id])}
                className={cn(
                  "inline-flex min-h-13 cursor-pointer items-center gap-2.5 rounded-full border-2 py-1 pr-4 pl-1 font-medium transition-colors",
                  on ? "border-forest bg-sage-light text-forest" : "border-line bg-paper text-ink hover:border-forest",
                  error && !chosen.length && "border-danger",
                )}
              >
                <span className="relative grid shrink-0">
                  <Avatar name={fullName(person)} photo={person.photo} size="sm" decorative />
                  {on && (
                    <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-forest text-on-forest ring-2 ring-paper">
                      <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                    </span>
                  )}
                </span>
                {person.firstName}
                {person.id === currentPersonId && <span className="font-normal text-ink-soft">(you)</span>}
                {person.deathDate && <span className="sr-only">, remembered</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function PeopleField({ draft, change }: Pick<FieldsProps, "draft" | "change">) {
  return (
    <PeoplePicker
      big
      label="Who is in it?"
      hint="Tap everyone who is in the photo or the story."
      people={family.people}
      chosen={draft.people}
      onChange={(people) => change({ people })}
    />
  );
}
