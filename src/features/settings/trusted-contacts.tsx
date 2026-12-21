"use client";

import { Check, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Avatar, Button, pickState } from "@/components/ui";
import { cn } from "@/lib/cn";
import { relativesOf } from "@/features/members/members-data";
import { useMembersStore } from "@/features/members/members-store";
import { Section } from "./section";
import { setTrusted, useSave, useSettings } from "./settings-store";

const MOST = 2;

const steps = [
  "You choose one or two people you trust.",
  "When you have passed away, one of them lets us know.",
  "We check with care, and only then give your sealed memories to the people you chose.",
];

const together = (names: string[]) => names.join(" and ");

/** The one or two members who let us know when the member has passed away, so their sealed memories can open. */
export function TrustedContacts() {
  const { added, removed, edits } = useMembersStore();
  const people = relativesOf(added, removed, edits).filter((person) => person.status === "member" && !person.you);
  const saved = useSettings().trusted.filter((id) => people.some((person) => person.id === id));
  const [chosen, setChosen] = useState(saved);
  const [problem, setProblem] = useState<string>();
  const { busy, save } = useSave();
  const changed = chosen.length !== saved.length || chosen.some((id) => !saved.includes(id));
  const firstNames = (ids: string[]) => ids.map((id) => people.find((person) => person.id === id)?.firstName ?? "");

  function toggle(id: string) {
    setProblem(undefined);
    setChosen((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (chosen.length === 0) {
      setProblem("Choose one or two people.");
      return;
    }
    const names = together(firstNames(chosen));
    await save(
      () => setTrusted(chosen),
      chosen.length === 1 ? `${names} is now your trusted contact.` : `${names} are now your trusted contacts.`,
    );
  }

  return (
    <Section id="trusted-contacts" title="Trusted contacts">
      <ol className="mt-5 grid max-w-2xl gap-3">
        {steps.map((step, i) => (
          <li key={step} className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-gold font-display text-xl text-walnut lining-nums"
            >
              {i + 1}
            </span>
            <span className="pt-1 text-ink">{step}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 flex max-w-2xl items-start gap-3 text-ink-soft">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-forest" />
        They never see what you sealed. They only let us know.
      </p>

      <form noValidate onSubmit={submit} className="mt-8 grid gap-5">
        <fieldset className="grid gap-3">
          <legend className="mb-3 font-medium text-ink">
            Choose one or two <span className="font-normal text-ink-soft">(of the members with an account)</span>
          </legend>
          {people.length === 0 ? (
            <p className="text-ink-soft">No one else in the family has an account yet.</p>
          ) : (
            <ul className="grid max-w-2xl gap-3 sm:grid-cols-2">
              {people.map((person) => {
                const on = chosen.includes(person.id);
                const full = !on && chosen.length >= MOST;
                return (
                  <li key={person.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={full}
                      onClick={() => toggle(person.id)}
                      className={cn(
                        "flex min-h-tap w-full items-center gap-3 rounded-xl border-2 bg-paper p-3 text-left transition-colors",
                        full ? "cursor-not-allowed border-line opacity-55" : cn("cursor-pointer", pickState(on)),
                      )}
                    >
                      <Avatar
                        name={`${person.firstName} ${person.lastName}`}
                        photo={person.photo}
                        size="md"
                        decorative
                      />
                      <span className="grid min-w-0 flex-1 leading-tight">
                        <span className="truncate text-lg text-ink">
                          {person.firstName} {person.lastName}
                        </span>
                        <span className="truncate text-sm text-ink-soft">{person.relationship}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-full border-2",
                          on ? "border-forest bg-forest text-paper" : "border-line-strong",
                        )}
                      >
                        {on && <Check className="size-4" strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {problem && <p className="text-sm font-medium text-danger">{problem}</p>}
        </fieldset>
        <Button type="submit" loading={busy} disabled={!changed} className="max-sm:w-full sm:justify-self-end">
          Save
        </Button>
      </form>
    </Section>
  );
}
