import type { Choice } from "@/components/ui";
import { currentPersonId, family } from "@/data/mock-family";
import { founderId, profileAddedBy, relationshipToMe, whoCanInvite, withAccount } from "@/data/mock-members";
import type { Relationship } from "@/data/types";
import type { AddedProfile, ProfileEdit } from "./members-store";

export const MEMBERS = "/members";

/** Member: has an account. Profile: kept by the family. Remembered: has passed away. */
export type Status = "member" | "profile" | "remembered";

/** One face on the page. */
export interface Relative {
  id: string;
  firstName: string;
  lastName: string;
  photo?: string;
  birthDate?: string;
  deathDate?: string;
  /** "Your mother", "You" */
  relationship: string;
  status: Status;
  /** 1 is the oldest generation */
  generation: number;
  founder: boolean;
  you: boolean;
  /** Added in this tab: there is no profile page to open yet */
  added: boolean;
}

/** The choices of the Invite form, in the order the family grows. */
export const relationshipChoices: Choice[] = [
  { value: "parent", label: "Parent" },
  { value: "partner", label: "Partner" },
  { value: "child", label: "Child" },
  { value: "sibling", label: "Brother or sister" },
  { value: "grandparent", label: "Grandparent" },
  { value: "grandchild", label: "Grandchild" },
  { value: "aunt-uncle", label: "Aunt or uncle" },
  { value: "niece-nephew", label: "Niece or nephew" },
  { value: "cousin", label: "Cousin" },
];

/** "Brother or sister" */
export function relationshipLabel(relationship: Relationship): string {
  return relationshipChoices.find((choice) => choice.value === relationship)?.label ?? "Relative";
}

/** "Your brother or sister" */
export function relationshipWords(relationship: Relationship): string {
  return `Your ${relationshipLabel(relationship).toLowerCase()}`;
}

/** Where someone new sits on the family tree, counted from the generation of the member who adds them. */
const generationStep: Record<Relationship, number> = {
  grandparent: -2,
  parent: -1,
  "aunt-uncle": -1,
  partner: 0,
  sibling: 0,
  cousin: 0,
  child: 1,
  "niece-nephew": 1,
  grandchild: 2,
};

/** Children under 16 have no account of their own, so they are added as a profile. */
export const notYetSixteen = (relationship: string) =>
  relationship === "child" || relationship === "grandchild" || relationship === "niece-nephew";

export const isFounder = (personId: string) => personId === founderId;
export const canInvite = (personId: string) => whoCanInvite === "everyone" || isFounder(personId);

/** A profile without an account is changed only by whoever added it, and by the family's founder. */
export const canEditProfile = (profile: Pick<Relative, "id" | "added">) =>
  profile.added || isFounder(currentPersonId) || profileAddedBy[profile.id] === currentPersonId;

const me = family.people.find((person) => person.id === currentPersonId)!;

/** Everyone in the family, the oldest generation first, without those the Founder has removed. */
export function relativesOf(
  added: AddedProfile[],
  removed: string[],
  edits: Record<string, ProfileEdit> = {},
): Relative[] {
  const known: Relative[] = family.people
    .filter((person) => !removed.includes(person.id))
    .map((person) => ({
      id: person.id,
      firstName: edits[person.id]?.firstName ?? person.firstName,
      lastName: edits[person.id]?.lastName ?? person.lastName,
      photo: edits[person.id]?.photo ?? person.photo,
      birthDate: edits[person.id]?.birthDate ?? person.birthDate,
      deathDate: person.deathDate,
      relationship: person.id === currentPersonId ? "You" : (relationshipToMe[person.id] ?? "Family"),
      status: person.deathDate ? "remembered" : withAccount.includes(person.id) ? "member" : "profile",
      generation: person.generation,
      founder: isFounder(person.id),
      you: person.id === currentPersonId,
      added: false,
    }));
  const fresh: Relative[] = added.map((person) => ({
    ...person,
    firstName: edits[person.id]?.firstName ?? person.firstName,
    lastName: edits[person.id]?.lastName ?? person.lastName,
    photo: edits[person.id]?.photo ?? person.photo,
    birthDate: edits[person.id]?.birthDate ?? person.birthDate,
    relationship: person.relationship ? relationshipWords(person.relationship) : (person.ties ?? "Family"),
    status: person.deathDate !== undefined ? "remembered" : "profile",
    generation: person.generation ?? me.generation + (person.relationship ? generationStep[person.relationship] : 0),
    founder: false,
    you: false,
    added: true,
  }));
  return [...known, ...fresh].sort(
    (a, b) => a.generation - b.generation || (a.birthDate ?? "9999").localeCompare(b.birthDate ?? "9999"),
  );
}

/** A photo from this device made small enough to keep in the tab: a face, or the family's cover. */
export async function keepablePhoto(url: string, longest: number): Promise<string> {
  const picture = await createImageBitmap(await (await fetch(url)).blob());
  const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** While there is no back end: waits like sending would. */

/** Today on this device, or the day of another moment, "YYYY-MM-DD", for what is done with a tap. */
export function todayHere(now = new Date()): string {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}
