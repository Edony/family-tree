"use client";

import { useState, type FormEvent } from "react";
import { Button, DateInput, Modal, TextArea, TextInput, useToast } from "@/components/ui";
import { PhotoPicker } from "@/features/onboarding/photo-picker";
import type { Picked } from "@/features/onboarding/onboarding-service";
import { keepablePhoto, todayHere } from "@/features/members/members-data";
import { editProfile, type ProfileEdit } from "@/features/members/members-store";
import type { Profile } from "./profile-data";
import { aMoment } from "@/lib/a-moment";

/** The hobbies typed, one by one; the same one twice, in any letters, counts once. */
const listed = (text: string) =>
  text
    .split(",")
    .map((hobby) => hobby.trim())
    .filter((hobby, i, all) => hobby && all.findIndex((one) => one.toLowerCase() === hobby.toLowerCase()) === i);

type Problems = Partial<Record<"firstName" | "lastName" | "birthDate", string>>;

/**
 * The parts of a profile anyone can tell: the photo, where they were born, their story and what they love.
 * On the member's own profile also their name and their date of birth, which only they can change.
 */
export function useProfileForm(profile: Profile, own = false) {
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? "");
  const [birthPlace, setBirthPlace] = useState(profile.birthPlace ?? "");
  const [story, setStory] = useState(profile.story ?? "");
  const [hobbies, setHobbies] = useState(profile.hobbies.join(", "));
  const [problems, setProblems] = useState<Problems>({});

  const changed =
    photo !== null ||
    birthPlace.trim() !== (profile.birthPlace ?? "") ||
    story.trim() !== (profile.story ?? "") ||
    listed(hobbies).join() !== profile.hobbies.join() ||
    (own &&
      (firstName.trim() !== profile.firstName ||
        lastName.trim() !== profile.lastName ||
        birthDate !== (profile.birthDate ?? "")));

  /** Says what is missing beside the field. True when the form can be saved. */
  function check(): boolean {
    if (!own) return true;
    const found: Problems = {
      firstName: firstName.trim() ? undefined : "Your first name, please",
      lastName: lastName.trim() ? undefined : "Your family name, please",
      birthDate: birthDate ? undefined : "Your date of birth, please",
    };
    setProblems(found);
    return !Object.values(found).some(Boolean);
  }

  /** Keeps what was typed on the profile. */
  async function apply() {
    const kept = photo ? await keepablePhoto(photo.url, 480).catch(() => undefined) : undefined;
    const edit: ProfileEdit = {
      ...(kept && { photo: kept }),
      birthPlace: birthPlace.trim(),
      story: story.trim(),
      hobbies: listed(hobbies),
    };
    if (own) Object.assign(edit, { firstName: firstName.trim(), lastName: lastName.trim(), birthDate });
    editProfile(profile.id, edit);
    setHobbies(listed(hobbies).join(", "));
    setPhoto(null);
  }

  const forget = (field: keyof Problems) => setProblems((now) => ({ ...now, [field]: undefined }));

  const fields = (
    <>
      <PhotoPicker
        label="Add a photo"
        photo={photo ?? (profile.photo ? { url: profile.photo, name: profile.firstName } : null)}
        onPick={setPhoto}
        shape="round"
        frame="mx-auto h-40 w-32 rounded-portrait"
      />
      {own && (
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="First name"
            placeholder="e.g. Clara"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => {
              setFirstName(event.target.value);
              forget("firstName");
            }}
            error={problems.firstName}
          />
          <TextInput
            label="Family name"
            placeholder="e.g. Bennett"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => {
              setLastName(event.target.value);
              forget("lastName");
            }}
            error={problems.lastName}
          />
        </div>
      )}
      <div className={own ? "grid gap-5 sm:grid-cols-2" : "contents"}>
        {own && (
          <DateInput
            label="Date of birth"
            value={birthDate}
            max={todayHere()}
            onChange={(day) => {
              setBirthDate(day);
              forget("birthDate");
            }}
            error={problems.birthDate}
          />
        )}
        <TextInput
          label="Place of birth"
          placeholder="e.g. Lyon"
          optional
          autoComplete="off"
          value={birthPlace}
          onChange={(event) => setBirthPlace(event.target.value)}
        />
      </div>
      <TextArea
        label={own ? "Your story" : "Their story"}
        placeholder={
          own
            ? "Where you grew up, what you did, what you want the family to know"
            : "Where they grew up, what they did, what the family remembers"
        }
        optional
        rows={5}
        value={story}
        onChange={(event) => setStory(event.target.value)}
      />
      <TextInput
        label="Hobbies and interests"
        hint="Separate them with commas."
        placeholder="e.g. Gardening, old films, crosswords"
        optional
        autoComplete="off"
        value={hobbies}
        onChange={(event) => setHobbies(event.target.value)}
      />
    </>
  );

  return { fields, changed, check, apply };
}

/** On the profile of someone without an account, or remembered: the family keeps it. */
export function EditProfileDialog({
  profile,
  open,
  onClose,
  onDone,
}: {
  profile: Profile;
  open: boolean;
  /** Closed with the X or Escape: what was written waits here until the next time */
  onClose: () => void;
  /** Saved or cancelled */
  onDone: () => void;
}) {
  const { fields, apply } = useProfileForm(profile);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    await Promise.all([apply(), aMoment()]);
    setBusy(false);
    onDone();
    toast({ tone: "success", message: `${profile.firstName}’s profile is saved.` });
  }

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      title={`${profile.firstName}’s profile`}
      actions={
        <>
          <Button variant="outline" onClick={onDone} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="profile-edit" loading={busy}>
            Save
          </Button>
        </>
      }
    >
      <form id="profile-edit" noValidate onSubmit={submit} className="grid gap-5">
        {fields}
      </form>
    </Modal>
  );
}
