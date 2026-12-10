"use client";

import { useState, type FormEvent } from "react";
import { Button, Checkbox, DateInput, Modal, Select, TextInput, useToast } from "@/components/ui";
import type { Relationship } from "@/data/types";
import { PhotoPicker } from "@/features/onboarding/photo-picker";
import type { Picked } from "@/features/onboarding/onboarding-service";
import { keepablePhoto, relationshipChoices, todayHere } from "./members-data";
import { addProfile } from "./members-store";
import { aMoment } from "@/lib/a-moment";

/** What the Invite form already knew, when a child is added as a profile instead. The form starts from it. */
export interface ProfileStart {
  firstName: string;
  lastName: string;
  relationship: Relationship;
}

interface Form {
  firstName: string;
  lastName: string;
  birthDate: string;
  relationship: string;
  passed: boolean;
  deathDate: string;
}

type Problems = Partial<Record<"firstName" | "lastName" | "relationship" | "deathDate", string>>;

const blank: Form = { firstName: "", lastName: "", birthDate: "", relationship: "", passed: false, deathDate: "" };

/**
 * A profile for someone without an account: a child, a relative who isn't online,
 * or someone who has passed away and is kept on the family's wall in loving memory.
 */
export function AddProfileDialog({
  open,
  start,
  onClose,
}: {
  open: boolean;
  start?: ProfileStart;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Form>(() => (start ? { ...blank, ...start } : blank));
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const today = open ? todayHere() : undefined;

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((now) => ({ ...now, [key]: value }));
    setProblems((now) => ({ ...now, [key]: undefined }));
  }

  function reset() {
    setForm(blank);
    setPhoto(null);
    setProblems({});
  }

  function close() {
    if (busy) return;
    reset();
    onClose();
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const found: Problems = {};
    if (!form.firstName.trim()) found.firstName = "Please write their first name.";
    if (!form.lastName.trim()) found.lastName = "Please write their family name.";
    if (!form.relationship) found.relationship = "Please choose who they are to you.";
    if (form.passed && form.deathDate && form.birthDate && form.deathDate < form.birthDate)
      found.deathDate = "This comes before the date they were born.";
    setProblems(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    const [kept] = await Promise.all([
      photo ? keepablePhoto(photo.url, 480).catch(() => undefined) : undefined,
      aMoment(),
    ]);
    const firstName = form.firstName.trim();
    addProfile({
      id: `added-${Date.now()}`,
      firstName,
      lastName: form.lastName.trim(),
      photo: kept,
      birthDate: form.birthDate || undefined,
      deathDate: form.passed ? form.deathDate : undefined,
      relationship: form.relationship as Relationship,
    });
    setBusy(false);
    reset();
    onClose();
    toast({
      tone: "success",
      message: form.passed
        ? `${firstName} has a place in the family, in loving memory.`
        : `${firstName} has been added to the family.`,
    });
  }

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="Add a profile"
      description="For a relative without an account: a child, someone who isn’t online, or someone who has passed away."
      actions={
        <>
          <Button variant="outline" onClick={close} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="profile-form" loading={busy}>
            Add to the family
          </Button>
        </>
      }
    >
      {/* Wide and low, so it fits on the screen without scrolling: the photo on the left, the details beside it. */}
      <form
        id="profile-form"
        noValidate
        onSubmit={save}
        className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-7"
      >
        <PhotoPicker
          label="Add a photo"
          photo={photo}
          onPick={setPhoto}
          shape="round"
          frame="mx-auto h-40 w-32 rounded-portrait"
        />
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="First name"
              placeholder="e.g. Rose"
              autoComplete="off"
              value={form.firstName}
              onChange={(event) => set("firstName", event.target.value)}
              error={problems.firstName}
            />
            <TextInput
              label="Family name"
              placeholder="e.g. Bennett"
              autoComplete="off"
              value={form.lastName}
              onChange={(event) => set("lastName", event.target.value)}
              error={problems.lastName}
            />
            <Select
              label="Who they are to you"
              options={relationshipChoices}
              value={form.relationship}
              onChange={(value) => set("relationship", value)}
              error={problems.relationship}
            />
            <DateInput
              label="Date of birth"
              optional
              max={today}
              value={form.birthDate}
              onChange={(value) => set("birthDate", value)}
            />
          </div>
          <div className="grid gap-4 rounded-lg bg-linen/70 px-4 py-3">
            <Checkbox
              label="They have passed away"
              hint="Their profile is kept with the family, in loving memory."
              checked={form.passed}
              onChange={(event) => set("passed", event.target.checked)}
            />
            {form.passed && (
              <DateInput
                label="The day they passed away"
                optional
                min={form.birthDate || undefined}
                max={today}
                value={form.deathDate}
                onChange={(value) => set("deathDate", value)}
                error={problems.deathDate}
              />
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
