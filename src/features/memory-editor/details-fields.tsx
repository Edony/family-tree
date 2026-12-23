"use client";

import { useId, useState } from "react";
import { Avatar, DateInput, SearchBox, Select, TextInput, pickState } from "@/components/ui";
import { currentPersonId, family, fullName } from "@/data/mock-family";
import type { DateKnown, Person } from "@/data/types";
import { cn } from "@/lib/cn";
import { plain } from "@/lib/plain";
import type { Draft, Problems } from "./editor-state";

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
            "bg-paper text-ink",
            pickState(value === key),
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
          {words}
        </label>
      ))}
    </div>
  );
}

/** When it happened, told only as far as it is known: a day, a month, a year, or a guess at the year. */
export function WhenField({ label, draft, change, problems, today }: FieldsProps & { label: string }) {
  const id = useId();
  const recipe = draft.keeping === "recipe";
  const year = (label: string) => (
    <TextInput
      label={label}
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
      <legend className="mb-4 font-display text-2xl text-ink">{label}</legend>
      {/* A recipe didn't happen on a day, so say why a year is asked for. */}
      {recipe && (
        <p className="-mt-5 text-sm text-ink-soft">Roughly is fine. It puts the recipe in its place on the Timeline.</p>
      )}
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
              error={problems.month}
              onChange={(month) => change({ month })}
            />
            {year("Year")}
          </>
        )}
        {draft.dateKnown === "year" && year("Year")}
        {draft.dateKnown === "around" && year("Roughly which year")}
      </div>
    </fieldset>
  );
}

/** Places already written on the family's memories, offered as they type. */
const knownPlaces = [...new Set(family.memories.map((memory) => memory.place).filter(Boolean))] as string[];

export function PlaceField({
  label,
  example,
  draft,
  change,
}: Pick<FieldsProps, "draft" | "change"> & { label: string; example: string }) {
  const id = useId();
  return (
    <>
      <TextInput
        label={label}
        placeholder={example}
        name="place"
        optional
        maxLength={80}
        autoComplete="off"
        list={`${id}-places`}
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
  const shown = people.filter((person) => plain(fullName(person)).includes(plain(query.trim())));
  return (
    <fieldset className="grid gap-3" aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <legend className={cn("mb-1 text-ink", big ? "font-display text-2xl" : "font-medium")}>{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {people.length > 12 && <SearchBox label="Find someone" value={query} onChange={setQuery} className="max-w-sm" />}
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
                  "bg-paper text-ink",
                  pickState(on),
                  error && !chosen.length && "border-danger",
                )}
              >
                <Avatar name={fullName(person)} photo={person.photo} size="sm" decorative />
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

export function PeopleField({ label, draft, change }: Pick<FieldsProps, "draft" | "change"> & { label: string }) {
  return (
    <PeoplePicker
      big
      label={label}
      people={family.people}
      chosen={draft.people}
      onChange={(people) => change({ people })}
    />
  );
}
