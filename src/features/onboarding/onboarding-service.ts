/**
 * Stands in for the back end. Nothing is uploaded or stored: photos stay in this browser tab only.
 *
 * /onboarding             someone who has just signed up and verified their email: three steps
 * /onboarding?invited=1   someone who joined through an invitation: their family already exists
 * Sending an invitation to an email starting with "error@" fails, to show how that looks.
 */

export interface NewMember {
  firstName: string;
  lastName: string;
  /** The family they made, or the one they joined */
  familyName: string;
}

export function whoIsNew(invited: boolean): NewMember {
  return invited
    ? { firstName: "Arthur", lastName: "Miller", familyName: "Miller" }
    : { firstName: "Clara", lastName: "Bennett", familyName: "Bennett" };
}

/** A photo chosen on this device, shown from memory until there is somewhere to upload it. */
export interface Picked {
  url: string;
  name: string;
}

export interface Profile {
  firstName: string;
  lastName: string;
  photo: Picked | null;
  born: string;
  birthPlace: string;
  story: string;
  interests: string;
}

export type Privacy = "family" | "me";

export interface Memory {
  photo: Picked | null;
  title: string;
  year: string;
  /** "YYYY-MM-DD", when the exact day is known */
  day: string;
  story: string;
  privacy: Privacy;
}

const aMoment = (ms = 900) => new Promise((resolve) => setTimeout(resolve, ms));

export async function saveMemory(memory: Memory): Promise<void> {
  await aMoment();
  if (!memory.photo) throw new Error("A memory needs its photo.");
}

export async function inviteRelative(email: string): Promise<void> {
  await aMoment(1200);
  if (email.toLowerCase().startsWith("error@")) throw new Error("The service did not answer.");
}
