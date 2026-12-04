/**
 * Stands in for the back end: invitations made up for showing each state. Nothing is sent or stored.
 *
 * /invite?token=demo           an open invitation with a note and a profile already waiting
 * /invite?token=simple         an open invitation without either
 * /invite?token=error          joining fails as if the service were away
 * /invite?token=expired        the invitation has run out
 * /invite?token=used           the invitation was already used to join
 * /invite?token=other-account  someone else is logged in on this browser
 * Any other token, or none, is an invitation that cannot be found.
 */

export interface Photo {
  src: string;
  /** An old photograph, shown in sepia */
  old?: boolean;
}

export interface Invitation {
  token: string;
  status: "open" | "expired" | "used";
  family: { name: string; cover: Photo & { focus?: string } };
  from: { firstName: string; photo: string; /** "She", "He" */ subject: string; /** "her", "his" */ possessive: string };
  /** What the new member is to the person who invited them */
  relation: string;
  you: { firstName: string; lastName: string; email: string };
  note?: string;
  /** Someone had already made a page for this person */
  waiting?: { memories: number; photos: Photo[] };
  /** The account logged in on this browser, when it is not the one invited */
  signedInAs?: string;
}

const sarahsFather: Invitation = {
  token: "demo",
  status: "open",
  family: { name: "Miller", cover: { src: "porch-family", focus: "50% 70%" } },
  from: { firstName: "Sarah", photo: "p-mother", subject: "She", possessive: "her" },
  relation: "father",
  you: { firstName: "Arthur", lastName: "Miller", email: "arthur.miller@example.com" },
  note: "Dad, I’ve started putting our old photos here. Come and tell us the stories behind them.",
  waiting: {
    memories: 12,
    photos: [{ src: "v-man-child", old: true }, { src: "v-wedding-car", old: true }, { src: "v-man-girl", old: true }],
  },
};

const tomsMother: Invitation = {
  token: "simple",
  status: "open",
  family: { name: "Miller", cover: { src: "dinner", focus: "50% 40%" } },
  from: { firstName: "Tom", photo: "p-uncle", subject: "He", possessive: "his" },
  relation: "mother",
  you: { firstName: "Rose", lastName: "Miller", email: "rose.miller@example.com" },
};

const invitations: Record<string, Invitation> = {
  demo: sarahsFather,
  simple: tomsMother,
  error: { ...sarahsFather, token: "error" },
  expired: { ...sarahsFather, token: "expired", status: "expired" },
  used: { ...sarahsFather, token: "used", status: "used" },
  "other-account": { ...sarahsFather, token: "other-account", signedInAs: "maria.lopez@example.com" },
};

export function findInvitation(token: string | null): Invitation | null {
  return (token && invitations[token]) || null;
}

const WAIT_MS = 1200;
const aMoment = () => new Promise((resolve) => setTimeout(resolve, WAIT_MS));

export interface NewMember {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
}

export async function joinFamily({ token }: NewMember): Promise<void> {
  await aMoment();
  if (token === "error") throw new Error("The service did not answer.");
}

/** Lets the person who invited them know that a new invitation is needed. */
export async function askForNewInvitation(token: string): Promise<void> {
  await aMoment();
  if (!findInvitation(token)) throw new Error("There is no such invitation.");
}

export async function logOut(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600));
}
