"use client";

import { LockKeyhole, UserRound } from "lucide-react";
import { useState } from "react";
import { DateInput, TextArea, TextInput, pickState } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Memory, Picked, Privacy, Profile } from "./onboarding-service";

export interface Family {
  name: string;
  cover: Picked | null;
}

export type Problems = Partial<Record<string, string>>;

export interface FieldsProps<T> {
  value: T;
  onChange: (value: T) => void;
  /** Mistakes, shown once Continue was pressed */
  problems: Problems;
}

/** Today on this device, as "YYYY-MM-DD" */
export function today(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

export function FamilyNameField({ value, onChange, problems }: FieldsProps<Family>) {
  return (
    <TextInput
      label="Family name"
      placeholder="e.g. The Bennetts"
      name="familyName"
      maxLength={60}
      autoComplete="off"
      value={value.name}
      error={problems.familyName}
      onChange={(event) => onChange({ ...value, name: event.target.value })}
    />
  );
}

export function NameFields({ value, onChange, problems }: FieldsProps<Profile>) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
      <TextInput
        label="First name"
        placeholder="e.g. Clara"
        name="firstName"
        autoComplete="given-name"
        maxLength={60}
        value={value.firstName}
        error={problems.firstName}
        onChange={(event) => onChange({ ...value, firstName: event.target.value })}
      />
      <TextInput
        label="Last name"
        placeholder="e.g. Bennett"
        name="lastName"
        autoComplete="family-name"
        maxLength={60}
        value={value.lastName}
        error={problems.lastName}
        onChange={(event) => onChange({ ...value, lastName: event.target.value })}
      />
    </div>
  );
}

/** Everything here is optional. */
export function AboutFields({ value, onChange }: Pick<FieldsProps<Profile>, "value" | "onChange">) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
        <DateInput
          label="Date of birth"
          name="born"
          optional
          max={today()}
          value={value.born}
          onChange={(born) => onChange({ ...value, born })}
        />
        <TextInput
          label="Place of birth"
          placeholder="e.g. Lyon"
          name="birthPlace"
          optional
          maxLength={80}
          value={value.birthPlace}
          onChange={(event) => onChange({ ...value, birthPlace: event.target.value })}
        />
      </div>
      <TextArea
        label="Your story in a few lines"
        placeholder="Where you grew up, what you love, who you are in the family"
        name="story"
        optional
        rows={4}
        maxLength={600}
        hint="Where you grew up, what you did, who you love."
        value={value.story}
        onChange={(event) => onChange({ ...value, story: event.target.value })}
      />
      <TextInput
        label="Hobbies and interests"
        placeholder="e.g. Gardening, old films, crosswords"
        name="interests"
        optional
        maxLength={160}
        hint="For example: gardening, football, old films"
        value={value.interests}
        onChange={(event) => onChange({ ...value, interests: event.target.value })}
      />
    </div>
  );
}

/** The title, when, the story and who can see it: everything about the memory but its photo. */
export function StoryFields({ value, onChange, problems, familyName }: FieldsProps<Memory> & { familyName: string }) {
  const [exactDay, setExactDay] = useState(Boolean(value.day));
  return (
    <div className="grid gap-6">
      <TextInput
        label="Title"
        placeholder="e.g. Sunday lunch at Grandma’s"
        name="title"
        maxLength={80}
        hint="For example: Grandma’s garden in summer"
        value={value.title}
        error={problems.title}
        onChange={(event) => onChange({ ...value, title: event.target.value })}
      />
      <div className="grid gap-3">
        {exactDay ? (
          <DateInput
            label="When it happened"
            name="day"
            min="1800-01-01"
            max={today()}
            value={value.day}
            error={problems.year}
            onChange={(day) => onChange({ ...value, day, year: day.slice(0, 4) })}
          />
        ) : (
          <TextInput
            label="The year it happened"
            placeholder="e.g. 1975"
            name="year"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            hint="Roughly is fine."
            className="max-w-56"
            value={value.year}
            error={problems.year}
            onChange={(event) =>
              onChange({
                ...value,
                year: event.target.value.replace(/\D/g, ""),
              })
            }
          />
        )}
        <button
          type="button"
          onClick={() => {
            if (exactDay) onChange({ ...value, day: "" });
            setExactDay(!exactDay);
          }}
          className="min-h-tap cursor-pointer justify-self-start text-left font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
        >
          {exactDay ? "I only know the year" : "I know the exact day"}
        </button>
      </div>
      <TextArea
        label="The story behind it"
        placeholder="What happened, and who was there"
        name="memoryStory"
        optional
        rows={4}
        maxLength={2000}
        hint="Who is in it, where it was, what happened that day."
        value={value.story}
        onChange={(event) => onChange({ ...value, story: event.target.value })}
      />
      <WhoCanSee
        value={value.privacy}
        onChange={(privacy) => onChange({ ...value, privacy })}
        familyName={familyName}
      />
    </div>
  );
}

function WhoCanSee({
  value,
  onChange,
  familyName,
}: {
  value: Privacy;
  onChange: (privacy: Privacy) => void;
  familyName: string;
}) {
  const choices = [
    {
      key: "family" as const,
      Icon: LockKeyhole,
      title: "Family only",
      text: `Everyone in the ${familyName} family`,
    },
    {
      key: "me" as const,
      Icon: UserRound,
      title: "Only me",
      text: "Until you choose to share it",
    },
  ];
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 font-medium text-ink">Who can see it</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {choices.map(({ key, Icon, title, text }) => (
          <label
            key={key}
            className={cn(
              "flex min-h-tap cursor-pointer items-start gap-3 rounded-xl border-2 bg-paper px-4 py-3 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest",
              pickState(value === key),
            )}
          >
            <input
              type="radio"
              name="privacy"
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-forest" />
            <span className="grid">
              <span className="font-medium text-ink">{title}</span>
              <span className="text-sm text-ink-soft">{text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
