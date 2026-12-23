"use client";

import { useState, type FormEvent } from "react";
import { Button, Modal, Select, TextArea, TextInput, useToast } from "@/components/ui";
import { currentPersonId } from "@/data/mock-family";
import type { Relationship } from "@/data/types";
import { cn } from "@/lib/cn";
import { PhotoPicker } from "@/features/onboarding/photo-picker";
import type { Picked } from "@/features/onboarding/onboarding-service";
import { keepablePhoto } from "./members-data";
import { addProfile, editProfile } from "./members-store";
import { addToTree, type TreeAdd } from "./tree-store";
import { aMoment } from "@/lib/a-moment";
import { useOneStep } from "@/lib/use-one-step";

/** What the Invite form already knew, when a child is added this way instead. The form starts from it. */
export interface ProfileStart {
  firstName: string;
  lastName: string;
  relationship: Relationship;
}

/** Someone a new relative can be joined to: everyone on the list, or everyone on the tree. */
export interface Joinable {
  id: string;
  name: string;
  /** Their row on the tree, when the app knows it */
  generation?: number;
}

type Kind = TreeAdd["rel"];

const kinds: { value: Kind; label: string; word: string; step: number }[] = [
  { value: "child", label: "A child of", word: "child", step: 1 },
  { value: "partner", label: "The partner of", word: "partner", step: 0 },
  { value: "parent", label: "A parent of", word: "parent", step: -1 },
  { value: "sibling", label: "A brother or sister of", word: "brother or sister", step: 0 },
];

/** The form asks in three short steps: who they are, when and where they were born, and their story. */
const leads = [
  "Only the name is needed.",
  "When and where they were born. Leave out what you don’t know.",
  "What they did, and what the family remembers about them.",
];

interface Form {
  name: string;
  kind: Kind;
  of: string;
  born: string;
  died: string;
  birthPlace: string;
  birthName: string;
  work: string;
  about: string;
}

type Problems = Partial<Record<"name" | "of" | "born" | "died", string>>;

const blank = (of: string, kind: Kind): Form => ({
  name: "",
  kind,
  of,
  born: "",
  died: "",
  birthPlace: "",
  birthName: "",
  work: "",
  about: "",
});

/** What is wrong with a year, if anything. It can be left out. */
function yearProblem(year: string) {
  if (!year) return undefined;
  if (!/^\d{4}$/.test(year)) return "Write the year with four digits, like 1984.";
  if (Number(year) > new Date().getFullYear()) return "This year hasn’t come yet.";
}

/**
 * Add a relative: someone without an account of their own, such as a child, a grandparent who isn't online, or
 * someone who has passed away. The same form on Family members and on the Family tree, and whoever is added is on
 * both. Only the name is needed; the dates and their story come after, and can be left out.
 */
export function AddRelativeDialog({
  open,
  people,
  of = currentPersonId,
  kind = "child",
  start,
  onClose,
  onAdded,
}: {
  open: boolean;
  people: Joinable[];
  /** Who they are joined to at first: you, or the person chosen on the tree */
  of?: string;
  kind?: Kind;
  start?: ProfileStart;
  onClose: () => void;
  /** Once they are added, with their new id */
  onAdded?: (id: string) => void;
}) {
  const fresh = () => ({ ...blank(of, kind), ...(start && { name: `${start.firstName} ${start.lastName}`.trim() }) });
  const [form, setForm] = useState<Form>(fresh);
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const oneStep = useOneStep();
  const last = step === leads.length - 1;

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((now) => ({ ...now, [key]: value }));
    setProblems((now) => ({ ...now, [key]: undefined }));
  }

  function reset() {
    setForm(blank(of, kind));
    setStep(0);
    setPhoto(null);
    setProblems({});
  }

  /** Closed with the X or Escape: what was written waits here until the next time. */
  function close() {
    if (busy) return;
    setProblems({});
    onClose();
  }

  function back() {
    if (!oneStep()) return;
    if (step) return setStep(step - 1);
    reset();
    onClose();
  }

  /** What is wrong on this step, if anything. */
  function check(): Problems {
    const found: Problems = {};
    if (step === 0) {
      if (!form.name.trim()) found.name = "Please write their name.";
      if (!people.some((person) => person.id === form.of)) found.of = "Please choose who they are related to.";
    }
    if (step === 1) {
      const [born, died] = [yearProblem(form.born), yearProblem(form.died)];
      if (born) found.born = born;
      if (died) found.died = died;
      else if (form.born && form.died && form.died < form.born) found.died = "This is before the year they were born.";
    }
    return found;
  }

  async function next(event: FormEvent) {
    event.preventDefault();
    if (!oneStep()) return;
    const found = check();
    setProblems(found);
    if (Object.keys(found).length) return;
    if (!last) {
      setStep(step + 1);
      return;
    }

    setBusy(true);
    const [kept] = await Promise.all([
      photo ? keepablePhoto(photo.url, 480).catch(() => undefined) : undefined,
      aMoment(),
    ]);
    const to = people.find((person) => person.id === form.of)!;
    const id = `added-${Date.now().toString(36)}`;
    const name = form.name.trim().replace(/\s+/g, " ");
    const [firstName, ...rest] = name.split(" ");
    const kindOf = kinds.find((each) => each.value === form.kind)!;
    const mine = form.of === currentPersonId;
    const myRow = people.find((person) => person.id === currentPersonId)?.generation ?? 0;
    const birthPlace = form.birthPlace.trim();
    const about = form.about.trim();
    const { born, died } = form;

    addProfile({
      id,
      firstName,
      lastName: rest.join(" "),
      photo: kept,
      birthDate: born || undefined,
      deathDate: died || undefined,
      relationship: mine ? form.kind : undefined,
      ties: mine ? undefined : `${to.name.split(" ")[0]}’s ${kindOf.word}`,
      generation: (to.generation ?? myRow) + kindOf.step,
    });
    if (birthPlace || about) editProfile(id, { birthPlace: birthPlace || undefined, story: about || undefined });
    addToTree({
      id,
      to: form.of,
      rel: form.kind,
      p: {
        n: name,
        d: born && died ? `${born}–${died}` : born ? `b. ${born}` : died ? `d. ${died}` : "",
        born: [born, birthPlace].filter(Boolean).join(", "),
        died,
        job: form.work.trim(),
        bio: about,
        ...(form.birthName.trim() && { nee: `born ${form.birthName.trim()}` }),
        ...(kept && { photo: kept }),
      },
    });

    setBusy(false);
    reset();
    onClose();
    onAdded?.(id);
    toast({
      tone: "success",
      message: died
        ? `${firstName} has a place in the family, in loving memory.`
        : `${firstName} is in the family now.`,
    });
  }

  const choices = people
    .map(({ id, name }) => ({ value: id, label: id === currentPersonId ? `${name} (you)` : name }))
    .toSorted((a, b) => a.label.localeCompare(b.label));

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="Add a relative"
      description={leads[step]}
      actions={
        <>
          <Button variant="outline" onClick={back} disabled={busy}>
            {step ? "Back" : "Cancel"}
          </Button>
          <Button type="submit" form="relative-form" loading={busy}>
            {last ? "Add to the family" : "Next"}
          </Button>
        </>
      }
    >
      <span aria-hidden="true" className="-mt-2 mb-5 flex gap-1.5">
        {leads.map((lead, index) => (
          <span key={lead} className={cn("h-0.75 w-6 rounded-full", index <= step ? "bg-forest" : "bg-line")} />
        ))}
      </span>
      <p className="sr-only" aria-live="polite">
        Step {step + 1} of {leads.length}
      </p>
      <form id="relative-form" noValidate onSubmit={next} className="grid gap-4">
        {step === 0 && (
          // Wide and low: the photo on the left, who they are beside it.
          <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-7">
            <PhotoPicker
              label="Add a photo"
              photo={photo}
              onPick={setPhoto}
              shape="round"
              frame="mx-auto size-36 rounded-full"
            />
            <div className="grid gap-4">
              <TextInput
                label="Full name"
                maxLength={120}
                placeholder="For example, Sofia Bennett"
                autoComplete="off"
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                error={problems.name}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Who are they?"
                  options={kinds}
                  value={form.kind}
                  onChange={(value) => set("kind", value as Kind)}
                />
                <Select
                  label="Of"
                  options={choices}
                  value={form.of}
                  onChange={(value) => set("of", value)}
                  error={problems.of}
                />
              </div>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Born"
              optional
              inputMode="numeric"
              maxLength={4}
              placeholder="Year"
              value={form.born}
              onChange={(event) => set("born", event.target.value.trim())}
              error={problems.born}
            />
            <TextInput
              label="Died"
              optional
              inputMode="numeric"
              maxLength={4}
              placeholder="Year"
              value={form.died}
              onChange={(event) => set("died", event.target.value.trim())}
              error={problems.died}
            />
            <TextInput
              label="Birthplace"
              optional
              placeholder="Town or city"
              autoComplete="off"
              value={form.birthPlace}
              onChange={(event) => set("birthPlace", event.target.value)}
            />
            <TextInput
              label="Surname at birth"
              maxLength={60}
              optional
              placeholder="If it changed with marriage"
              autoComplete="off"
              value={form.birthName}
              onChange={(event) => set("birthName", event.target.value)}
            />
          </div>
        )}
        {step === 2 && (
          <>
            <TextInput
              label="Their work"
              optional
              placeholder="For example, teacher or carpenter"
              autoComplete="off"
              value={form.work}
              onChange={(event) => set("work", event.target.value)}
            />
            <TextArea
              label="A few words about them"
              optional
              rows={3}
              placeholder="What they loved, or what the family remembers"
              value={form.about}
              onChange={(event) => set("about", event.target.value)}
            />
          </>
        )}
      </form>
    </Modal>
  );
}
