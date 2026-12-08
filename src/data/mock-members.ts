import type { Relationship } from "./types";

/*
 * Who in the sample family has an account, who looks after the family space, and who has been invited.
 * All of it is invented, like the rest of the Bennetts.
 */

/**
 * The Family Founder, who started the space and looks after it: removes members and changes the family's name and
 * cover. Set it to anyone else, "thomas" for one, to see the page as an ordinary member does.
 */
export const founderId = "clara";

/**
 * Who may invite someone new. The client is still to decide between every member and only the Founder;
 * set it to "founder" and the Invite button is there for the Founder alone.
 */
export const whoCanInvite: "everyone" | "founder" = "everyone";

/**
 * People with an account of their own. Everyone else in the family has a profile kept by the others:
 * the children, and Minh, who isn't online much, so Hannah looks after his profile until he takes it over.
 */
export const withAccount = ["thomas", "eleanor", "daniel", "clara", "hannah"];

/** What each person is to Clara, who is signed in while there is no back end. */
export const relationshipToMe: Record<string, string> = {
  thomas: "Your father-in-law",
  eleanor: "Your mother-in-law",
  daniel: "Your husband",
  hannah: "Your sister-in-law",
  minh: "Your brother-in-law",
  theo: "Your nephew",
  lucy: "Your daughter",
  helene: "Your mother",
};

export interface Invitation {
  id: string;
  name: string;
  email: string;
  relationship: Relationship;
  note?: string;
  /** YYYY-MM-DD, the last time it was sent */
  sentOn: string;
}

/** Invitations sent and not yet answered. */
export const invitations: Invitation[] = [
  {
    id: "invite-julien",
    name: "Julien Moreau",
    email: "julien.moreau@example.com",
    relationship: "sibling",
    note: "Maman’s recipes are all in here now. Come and add yours. Clara",
    sentOn: "2026-11-24",
  },
  {
    id: "invite-margaret",
    name: "Margaret Clarke",
    email: "margaret.clarke@example.com",
    relationship: "aunt-uncle",
    sentOn: "2026-12-01",
  },
];
