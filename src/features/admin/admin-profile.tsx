"use client";

import { useState, type FormEvent } from "react";
import { Button, TextInput } from "@/components/ui";
import { keepablePhoto } from "@/features/members/members-data";
import type { Picked } from "@/features/onboarding/onboarding-service";
import { PhotoPicker } from "@/features/onboarding/photo-picker";
import { EmailPassword } from "@/features/settings/email-password";
import { Section } from "@/features/settings/section";
import { useSave } from "@/features/settings/settings-store";
import { AdminTitle } from "./admin-shell";
import { editMe, isAdminPassword, setAdminPassword, useAdmin, type Me } from "./admin-store";

/** The admin's own profile: the face and name the team sees, and the email and password they log in with. */
export function AdminProfile() {
  const { me } = useAdmin();
  return (
    <>
      <AdminTitle>My profile</AdminTitle>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6">
        {/* Keyed on the profile, so the fields show what was saved and not what the page was first drawn with. */}
        <ProfileForm key={`${me.firstName}-${me.lastName}-${me.photo?.length}`} me={me} />
        <EmailPassword
          account={{
            email: me.email,
            isPassword: isAdminPassword,
            setEmail: (email) => editMe({ email }),
            setPassword: setAdminPassword,
          }}
        />
      </div>
    </>
  );
}

function ProfileForm({ me }: { me: Me }) {
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [firstName, setFirstName] = useState(me.firstName);
  const [lastName, setLastName] = useState(me.lastName);
  const [problems, setProblems] = useState<{ firstName?: string; lastName?: string }>({});
  const { busy, save } = useSave();
  const changed = photo !== null || firstName.trim() !== me.firstName || lastName.trim() !== me.lastName;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = {
      firstName: firstName.trim() ? undefined : "Your first name, please",
      lastName: lastName.trim() ? undefined : "Your family name, please",
    };
    setProblems(found);
    if (found.firstName || found.lastName) return;
    await save(async () => {
      const kept = photo ? await keepablePhoto(photo.url, 480).catch(() => undefined) : undefined;
      editMe({ firstName: firstName.trim(), lastName: lastName.trim(), ...(kept && { photo: kept }) });
    }, "Your profile is saved.");
  }

  return (
    <Section id="profile" title="Profile" text="How the rest of the team sees you.">
      <form noValidate onSubmit={submit} className="mt-6 grid max-w-2xl gap-5">
        <PhotoPicker
          label="Add a photo"
          photo={photo ?? (me.photo ? { url: me.photo, name: me.firstName } : null)}
          onPick={setPhoto}
          shape="round"
          frame="h-40 w-32 rounded-portrait"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="First name"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => {
              setFirstName(event.target.value);
              setProblems((now) => ({ ...now, firstName: undefined }));
            }}
            error={problems.firstName}
          />
          <TextInput
            label="Family name"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => {
              setLastName(event.target.value);
              setProblems((now) => ({ ...now, lastName: undefined }));
            }}
            error={problems.lastName}
          />
        </div>
        <Button type="submit" loading={busy} disabled={!changed} className="max-sm:w-full sm:justify-self-end">
          Save
        </Button>
      </form>
    </Section>
  );
}
