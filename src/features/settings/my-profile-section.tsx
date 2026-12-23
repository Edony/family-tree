"use client";

import type { FormEvent } from "react";
import { AskBeforeLeaving, Button } from "@/components/ui";
import { currentPersonId } from "@/data/mock-family";
import { useProfile, type Profile } from "@/features/profile/profile-data";
import { useProfileForm } from "@/features/profile/profile-form";
import { Section } from "./section";
import { useSave } from "./settings-store";

/** The member's own profile, as the family sees it on their page. */
export function MyProfileSection() {
  const profile = useProfile(currentPersonId);
  return profile ? <MyProfileForm profile={profile} /> : null;
}

function MyProfileForm({ profile }: { profile: Profile }) {
  const { fields, changed, check, apply } = useProfileForm(profile, true);
  const { busy, save } = useSave();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (check()) await save(apply, "Your profile is saved.");
  }

  return (
    <Section id="my-profile" title="My profile" text="How the family sees you.">
      <form noValidate onSubmit={submit} className="mt-6 grid max-w-2xl gap-5">
        {fields}
        <Button type="submit" loading={busy} disabled={!changed} className="max-sm:w-full sm:justify-self-end">
          Save
        </Button>
      </form>
      <AskBeforeLeaving unsaved={() => changed && !busy} />
    </Section>
  );
}
