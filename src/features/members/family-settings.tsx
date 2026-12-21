"use client";

import { useState, type FormEvent } from "react";
import { Button, TextInput } from "@/components/ui";
import { PhotoPicker } from "@/features/onboarding/photo-picker";
import type { Picked } from "@/features/onboarding/onboarding-service";
import { Section } from "@/features/settings/section";
import { useSave } from "@/features/settings/settings-store";
import { keepablePhoto } from "./members-data";
import { setFamilyLook, useFamilyLook } from "./members-store";

/** In Account settings, for the Founder only: the family's name and the photo beside it, at the top of every page. */
export function FamilySettings() {
  const look = useFamilyLook();
  const [name, setName] = useState<string | null>(null);
  const [cover, setCover] = useState<Picked | null>(null);
  const [problem, setProblem] = useState<string>();
  const { busy, save } = useSave();
  const shownName = name ?? look.name;
  const changed = (name !== null && name.trim() !== look.name) || cover !== null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!shownName.trim()) {
      setProblem("Please give the family a name.");
      return;
    }
    await save(async () => {
      const kept = cover ? await keepablePhoto(cover.url, 1200).catch(() => look.cover) : look.cover;
      setFamilyLook(shownName.trim(), kept);
      setName(null);
      setCover(null);
    }, "The family’s name and photo are saved.");
  }

  return (
    <Section id="family" title="Your family" text="Only you can change this, as the family’s founder.">
      <form noValidate onSubmit={submit} className="mt-6 grid max-w-2xl gap-6">
        <TextInput
          label="The family’s name"
          placeholder="e.g. The Bennetts"
          autoComplete="off"
          value={shownName}
          onChange={(event) => {
            setName(event.target.value);
            setProblem(undefined);
          }}
          error={problem}
        />
        <div className="grid gap-2">
          <p className="font-medium text-ink">Cover photo</p>
          <PhotoPicker
            label="Choose a cover photo"
            photo={cover ?? { url: look.cover, name: "The family’s cover" }}
            onPick={setCover}
            shape="wide"
          />
        </div>
        <Button type="submit" loading={busy} disabled={!changed} className="max-sm:w-full sm:justify-self-end">
          Save
        </Button>
      </form>
    </Section>
  );
}
