/*
 * What the platform's own team sees in the admin area, while there is no back end: the family spaces, the people
 * with an account, and what waits for an answer. All of it is invented. The Bennetts are the sample family of the
 * rest of the app. No memory's content is here, only how many there are: the admin area never shows one.
 */

import { adminAccount } from "@/config/demo-account";
import { memoryLimits } from "@/config/memory";

export interface AdminFamily {
  id: string;
  name: string;
  founder: string;
  cover: string;
  createdOn: string;
  memories: number;
  /** Gigabytes */
  storage: number;
  /** People kept by the family without an account of their own */
  profiles: { name: string; remembered?: boolean }[];
}

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  photo?: string;
  family: string;
  joinedOn: string;
  /** Days since they last came in */
  lastSeen: number;
  memories: number;
  /** Has passed away, confirmed through Reveal After Passing */
  remembered?: boolean;
}

/** Reveal After Passing: a trusted contact let us know that a member has passed away. */
export interface RevealRequest {
  id: string;
  /** The member it is about */
  member: string;
  /** The trusted contact who let us know */
  reportedBy: string;
  /** What the member is to them */
  relation: string;
  /** How many days ago */
  daysAgo: number;
  /** A few words of theirs, if they wrote any */
  note?: string;
  /** The name of what they sent with it */
  document?: string;
  /** Memories sealed for after the member's passing, and how many people they go to */
  sealed: number;
  recipients: number;
  /** The member answered that they are still here, so the request closed by itself */
  stillHere?: boolean;
}

export interface ContentReport {
  id: string;
  kind: "comment" | "memory";
  /** The few words, or the title, that were reported. Only ever from something shared with the family. */
  excerpt: string;
  author: string;
  reportedBy: string;
  reason: string;
  /** What the member added in their own words, if anything */
  note?: string;
  /** The id of the comment or memory, for a report sent from the family app */
  about?: string;
  daysAgo: number;
}

/** An invitation sent from a family and not answered yet. Who it is for and when, never the note with it. */
export interface AdminInvitation {
  id: string;
  family: string;
  name: string;
  /** The member who sent it */
  by: string;
  /** How many days ago it was last sent */
  daysAgo: number;
  /** Not answered in time: the family has to send it again */
  expired?: boolean;
}

/** The days a Reveal After Passing request waits before it can be confirmed */
export const WAITING_DAYS = 14;

/** Gigabytes the platform may use */
export const storageLimit = 1024;

export const adminName = "Maya Ellison";

export const adminFamilies: AdminFamily[] = [
  {
    id: "bennett",
    name: "The Bennetts",
    founder: "clara",
    cover: "/photos/porch-family.jpg",
    createdOn: "2025-11-02",
    memories: 46,
    storage: 18.4,
    profiles: [
      { name: "Minh Tran" },
      { name: "Theo Bennett" },
      { name: "Lucy Bennett" },
      { name: "Hélène Moreau", remembered: true },
    ],
  },
  {
    id: "okafor",
    name: "The Okafors",
    founder: "samuel",
    cover: "/photos/dinner.jpg",
    createdOn: "2025-12-14",
    memories: 128,
    storage: 41.7,
    profiles: [{ name: "Chidi Okafor" }, { name: "Ada Okafor", remembered: true }],
  },
  {
    id: "lindqvist",
    name: "The Lindqvists",
    founder: "ruth",
    cover: "/photos/lawn.jpg",
    createdOn: "2026-01-20",
    memories: 213,
    storage: 46.4,
    profiles: [{ name: "Nils Lindqvist" }],
  },
  {
    id: "moreau",
    name: "The Moreaus of Lyon",
    founder: "sophie",
    cover: "/photos/picnic.jpg",
    createdOn: "2026-03-08",
    memories: 74,
    storage: 22.9,
    profiles: [],
  },
  {
    id: "patel",
    name: "The Patels",
    founder: "priya",
    cover: "/photos/garden-walk.jpg",
    createdOn: "2026-06-30",
    memories: 31,
    storage: 9.6,
    profiles: [{ name: "Meera Patel" }, { name: "Dev Patel" }],
  },
  {
    id: "garcia",
    name: "The Garcías",
    founder: "pedro",
    cover: "/photos/beach-family.jpg",
    createdOn: "2026-09-12",
    memories: 12,
    storage: 3.1,
    profiles: [],
  },
];

export const adminUsers: AdminUser[] = [
  {
    id: "clara",
    firstName: "Clara",
    lastName: "Bennett",
    email: "clara@bennetts.test",
    photo: "/sample/clara.jpg",
    family: "bennett",
    joinedOn: "2025-11-02",
    lastSeen: 0,
    memories: 19,
  },
  {
    id: "thomas",
    firstName: "Thomas",
    lastName: "Bennett",
    email: "thomas.bennett@example.com",
    photo: "/sample/thomas.jpg",
    family: "bennett",
    joinedOn: "2025-11-04",
    lastSeen: 2,
    memories: 10,
  },
  {
    id: "eleanor",
    firstName: "Eleanor",
    lastName: "Bennett",
    email: "eleanor.b@example.com",
    photo: "/sample/eleanor.jpg",
    family: "bennett",
    joinedOn: "2025-11-04",
    lastSeen: 1,
    memories: 9,
  },
  {
    id: "daniel",
    firstName: "Daniel",
    lastName: "Bennett",
    email: "dan.bennett@example.com",
    photo: "/sample/daniel.jpg",
    family: "bennett",
    joinedOn: "2025-11-03",
    lastSeen: 0,
    memories: 5,
  },
  {
    id: "hannah",
    firstName: "Hannah",
    lastName: "Tran",
    email: "hannah.tran@example.com",
    photo: "/sample/hannah.jpg",
    family: "bennett",
    joinedOn: "2025-11-18",
    lastSeen: 4,
    memories: 9,
  },
  {
    id: "samuel",
    firstName: "Samuel",
    lastName: "Okafor",
    email: "samuel.okafor@example.com",
    photo: "/photos/p-grandpa.jpg",
    family: "okafor",
    joinedOn: "2025-12-14",
    lastSeen: 12,
    memories: 41,
  },
  {
    id: "grace",
    firstName: "Grace",
    lastName: "Okafor",
    email: "grace.okafor@example.com",
    photo: "/photos/p-grandma.jpg",
    family: "okafor",
    joinedOn: "2025-12-15",
    lastSeen: 3,
    memories: 37,
  },
  {
    id: "david",
    firstName: "David",
    lastName: "Okafor",
    email: "d.okafor@example.com",
    photo: "/photos/p-father.jpg",
    family: "okafor",
    joinedOn: "2025-12-20",
    lastSeen: 1,
    memories: 30,
  },
  {
    id: "esther",
    firstName: "Esther",
    lastName: "Okafor",
    email: "esther.o@example.com",
    photo: "/photos/p-mother.jpg",
    family: "okafor",
    joinedOn: "2026-02-02",
    lastSeen: 6,
    memories: 20,
  },
  {
    id: "ruth",
    firstName: "Ruth",
    lastName: "Lindqvist",
    email: "ruth.lindqvist@example.com",
    photo: "/photos/p-grandma2.jpg",
    family: "lindqvist",
    joinedOn: "2026-01-20",
    lastSeen: 24,
    memories: 96,
  },
  {
    id: "anna",
    firstName: "Anna",
    lastName: "Lindqvist",
    email: "anna.lindqvist@example.com",
    photo: "/photos/p-aunt.jpg",
    family: "lindqvist",
    joinedOn: "2026-01-21",
    lastSeen: 0,
    memories: 71,
  },
  {
    id: "erik",
    firstName: "Erik",
    lastName: "Lindqvist",
    email: "erik.l@example.com",
    photo: "/photos/p-uncle.jpg",
    family: "lindqvist",
    joinedOn: "2026-02-11",
    lastSeen: 9,
    memories: 46,
  },
  {
    id: "sophie",
    firstName: "Sophie",
    lastName: "Moreau",
    email: "sophie.moreau@example.com",
    photo: "/photos/p-cousin.jpg",
    family: "moreau",
    joinedOn: "2026-03-08",
    lastSeen: 2,
    memories: 52,
  },
  {
    id: "luc",
    firstName: "Luc",
    lastName: "Moreau",
    email: "luc.moreau@example.com",
    photo: "/photos/p-grandpa2.jpg",
    family: "moreau",
    joinedOn: "2026-03-10",
    lastSeen: 15,
    memories: 22,
  },
  {
    id: "priya",
    firstName: "Priya",
    lastName: "Patel",
    email: "priya.patel@example.com",
    photo: "/photos/p-girl2.jpg",
    family: "patel",
    joinedOn: "2026-06-30",
    lastSeen: 1,
    memories: 24,
  },
  {
    id: "arjun",
    firstName: "Arjun",
    lastName: "Patel",
    email: "arjun.patel@example.com",
    photo: "/photos/p-ggpa.jpg",
    family: "patel",
    joinedOn: "2026-07-02",
    lastSeen: 30,
    memories: 7,
  },
  {
    id: "pedro",
    firstName: "Pedro",
    lastName: "García",
    email: "pedro.garcia@example.com",
    photo: "/photos/p-ggpa2.jpg",
    family: "garcia",
    joinedOn: "2026-09-12",
    lastSeen: 5,
    memories: 8,
  },
  {
    id: "lucia",
    firstName: "Lucía",
    lastName: "García",
    email: "lucia.garcia@example.com",
    photo: "/photos/p-ggma.jpg",
    family: "garcia",
    joinedOn: "2026-09-13",
    lastSeen: 2,
    memories: 4,
  },
];

/**
 * What the admin area may know about a person beyond their account: how much they do, never what any of it says.
 * `sight` is their memories by who can see them, in the order of `memoriesBySight`, and adds up to their memories.
 * Their trusted contacts can let the team know they have passed away; each Reveal After Passing request came from one.
 */
export interface UserDetails {
  comments: number;
  hearts: number;
  /** Gigabytes their photos and videos take */
  storage: number;
  sight: [number, number, number, number];
  trusted: { id: string; relation: string }[];
  emailConfirmed: boolean;
  /** Where they last logged in from */
  device: string;
}

export const userDetails: Record<string, UserDetails> = {
  clara: {
    comments: 34,
    hearts: 88,
    storage: 2.1,
    sight: [11, 3, 2, 3],
    trusted: [
      { id: "hannah", relation: "Sister-in-law" },
      { id: "thomas", relation: "Father" },
    ],
    emailConfirmed: true,
    device: "Safari on an iPhone",
  },
  thomas: {
    comments: 21,
    hearts: 40,
    storage: 1.2,
    sight: [8, 1, 1, 0],
    trusted: [
      { id: "eleanor", relation: "Wife" },
      { id: "clara", relation: "Daughter" },
    ],
    emailConfirmed: true,
    device: "Safari on an iPad",
  },
  eleanor: {
    comments: 15,
    hearts: 52,
    storage: 0.9,
    sight: [6, 1, 1, 1],
    trusted: [
      { id: "thomas", relation: "Husband" },
      { id: "clara", relation: "Daughter" },
    ],
    emailConfirmed: true,
    device: "Safari on an iPad",
  },
  daniel: {
    comments: 9,
    hearts: 17,
    storage: 0.6,
    sight: [4, 1, 0, 0],
    trusted: [],
    emailConfirmed: false,
    device: "Chrome on an Android phone",
  },
  hannah: {
    comments: 12,
    hearts: 30,
    storage: 1.4,
    sight: [6, 2, 1, 0],
    trusted: [{ id: "clara", relation: "Sister-in-law" }],
    emailConfirmed: true,
    device: "Chrome on a Windows laptop",
  },
  samuel: {
    comments: 58,
    hearts: 140,
    storage: 6.8,
    sight: [31, 5, 3, 2],
    trusted: [
      { id: "david", relation: "Son" },
      { id: "grace", relation: "Wife" },
    ],
    emailConfirmed: true,
    device: "Chrome on a Windows laptop",
  },
  grace: {
    comments: 49,
    hearts: 121,
    storage: 5.9,
    sight: [29, 4, 2, 2],
    trusted: [
      { id: "samuel", relation: "Husband" },
      { id: "david", relation: "Son" },
    ],
    emailConfirmed: true,
    device: "Safari on an iPhone",
  },
  david: {
    comments: 37,
    hearts: 76,
    storage: 4.4,
    sight: [24, 4, 2, 0],
    trusted: [{ id: "grace", relation: "Mother" }],
    emailConfirmed: true,
    device: "Chrome on a Mac",
  },
  esther: {
    comments: 18,
    hearts: 44,
    storage: 2.6,
    sight: [15, 3, 1, 1],
    trusted: [],
    emailConfirmed: true,
    device: "Chrome on an Android phone",
  },
  ruth: {
    comments: 112,
    hearts: 260,
    storage: 14.2,
    sight: [70, 12, 8, 6],
    trusted: [
      { id: "anna", relation: "Daughter" },
      { id: "erik", relation: "Son" },
    ],
    emailConfirmed: true,
    device: "Safari on an iPad",
  },
  anna: {
    comments: 96,
    hearts: 198,
    storage: 11.7,
    sight: [55, 10, 4, 2],
    trusted: [{ id: "erik", relation: "Brother" }],
    emailConfirmed: true,
    device: "Safari on a Mac",
  },
  erik: {
    comments: 44,
    hearts: 103,
    storage: 6.3,
    sight: [38, 5, 2, 1],
    trusted: [{ id: "anna", relation: "Sister" }],
    emailConfirmed: true,
    device: "Chrome on a Windows laptop",
  },
  sophie: {
    comments: 73,
    hearts: 150,
    storage: 9.1,
    sight: [40, 6, 4, 2],
    trusted: [{ id: "luc", relation: "Brother" }],
    emailConfirmed: true,
    device: "Safari on an iPhone",
  },
  luc: {
    comments: 28,
    hearts: 35,
    storage: 3.0,
    sight: [17, 4, 1, 0],
    trusted: [],
    emailConfirmed: true,
    device: "Firefox on a Linux laptop",
  },
  priya: {
    comments: 31,
    hearts: 84,
    storage: 3.8,
    sight: [18, 3, 2, 1],
    trusted: [{ id: "arjun", relation: "Husband" }],
    emailConfirmed: true,
    device: "Chrome on an Android phone",
  },
  arjun: {
    comments: 5,
    hearts: 12,
    storage: 0.8,
    sight: [6, 1, 0, 0],
    trusted: [{ id: "priya", relation: "Wife" }],
    emailConfirmed: false,
    device: "Chrome on an Android phone",
  },
  pedro: {
    comments: 11,
    hearts: 26,
    storage: 1.3,
    sight: [5, 1, 1, 1],
    trusted: [{ id: "lucia", relation: "Wife" }],
    emailConfirmed: true,
    device: "Safari on an iPhone",
  },
  lucia: {
    comments: 6,
    hearts: 19,
    storage: 0.7,
    sight: [3, 1, 0, 0],
    trusted: [{ id: "pedro", relation: "Husband" }],
    emailConfirmed: false,
    device: "Safari on an iPhone",
  },
};

export const revealRequests: RevealRequest[] = [
  {
    id: "reveal-ruth",
    member: "ruth",
    reportedBy: "anna",
    relation: "Her daughter",
    daysAgo: 16,
    note: "Mum died peacefully at home on 21 November, with all of us around her. The funeral was on the 29th.",
    document: "death-certificate-ruth-lindqvist.pdf",
    sealed: 6,
    recipients: 3,
  },
  {
    id: "reveal-samuel",
    member: "samuel",
    reportedBy: "david",
    relation: "His son",
    daysAgo: 9,
    note: "My father passed away in hospital on 28 November after a short illness.",
    document: "death-notice-samuel-okafor.pdf",
    sealed: 2,
    recipients: 2,
  },
  {
    id: "reveal-clara",
    member: "clara",
    reportedBy: "hannah",
    relation: "Her sister-in-law",
    daysAgo: 0,
    note: "I heard from a friend that Clara had an accident. I haven’t been able to reach the family yet.",
    sealed: 3,
    recipients: 2,
  },
  {
    id: "reveal-pedro",
    member: "pedro",
    reportedBy: "lucia",
    relation: "His wife",
    daysAgo: 21,
    sealed: 1,
    recipients: 1,
    stillHere: true,
  },
];

/** The Bennetts' are the ones Clara sees in the family app. */
export const adminInvitations: AdminInvitation[] = [
  {
    id: "invite-julien",
    family: "bennett",
    name: "Julien Moreau",
    by: "clara",
    daysAgo: 16,
  },
  {
    id: "invite-margaret",
    family: "bennett",
    name: "Margaret Clarke",
    by: "clara",
    daysAgo: 9,
  },
  {
    id: "invite-chidi",
    family: "okafor",
    name: "Chidi Okafor",
    by: "grace",
    daysAgo: 38,
    expired: true,
  },
  {
    id: "invite-meera",
    family: "patel",
    name: "Meera Patel",
    by: "priya",
    daysAgo: 2,
  },
  { id: "invite-rohan", family: "patel", name: "Rohan Patel", by: "arjun", daysAgo: 3 },
  { id: "invite-kavya", family: "patel", name: "Kavya Shah", by: "priya", daysAgo: 5 },
  { id: "invite-anil", family: "patel", name: "Anil Patel", by: "arjun", daysAgo: 8 },
  { id: "invite-sunita", family: "patel", name: "Sunita Patel", by: "priya", daysAgo: 11 },
  { id: "invite-nikhil", family: "patel", name: "Nikhil Mehta", by: "priya", daysAgo: 40, expired: true },
];

export const contentReports: ContentReport[] = [
  {
    id: "report-comment",
    kind: "comment",
    excerpt: "You were never there for any of us, so don’t pretend now.",
    author: "luc",
    reportedBy: "sophie",
    reason: "Unkind words under a memory of our mother",
    daysAgo: 1,
  },
  {
    id: "report-memory",
    kind: "memory",
    excerpt: "Erik after the party, 2009",
    author: "anna",
    reportedBy: "erik",
    reason: "A photo of me I didn’t agree to share",
    daysAgo: 3,
  },
  {
    id: "report-old",
    kind: "comment",
    excerpt: "Is this really the right year?",
    author: "esther",
    reportedBy: "grace",
    reason: "Sent by mistake",
    daysAgo: 12,
  },
];

/**
 * Memories added across the platform each month this year. With the 79 added in November and December 2025, they
 * make up every memory the families keep. December is the month under way.
 */
export const memoriesByMonth: { month: string; count: number }[] = [
  { month: "2026-01", count: 22 },
  { month: "2026-02", count: 28 },
  { month: "2026-03", count: 35 },
  { month: "2026-04", count: 31 },
  { month: "2026-05", count: 27 },
  { month: "2026-06", count: 33 },
  { month: "2026-07", count: 44 },
  { month: "2026-08", count: 38 },
  { month: "2026-09", count: 36 },
  { month: "2026-10", count: 49 },
  { month: "2026-11", count: 58 },
  { month: "2026-12", count: 24 },
];

/** How every memory on the platform is kept, by who can see it. Counted only: the admin area never opens one. */
export const memoriesBySight: { sight: string; count: number }[] = [
  { sight: "The family", count: 362 },
  { sight: "Only me", count: 81 },
  { sight: "Opens on a date", count: 37 },
  { sight: "After I’m gone", count: 24 },
];

/** The platform's rules the team can change in Settings. */
export interface PlatformRules {
  /** Days a Reveal After Passing request waits before it can be confirmed */
  waitingDays: number;
  /** Gigabytes each family may keep, unless the team gives it more */
  familyStorage: number;
  /** The longest video a memory can hold, in minutes */
  videoMinutes: number;
}

export const startingRules: PlatformRules = {
  waitingDays: WAITING_DAYS,
  familyStorage: 50,
  videoMinutes: memoryLimits.videoMinutes,
};

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  /** The owner can't be removed */
  owner?: boolean;
  /** Invited and not yet joined */
  invited?: boolean;
  photo?: string;
}

/** The people who can open the admin area. The first is the one logged in. */
export const adminTeam: TeamMember[] = [
  { id: "maya", name: adminName, email: adminAccount.email, owner: true },
  { id: "jonas", name: "Jonas Weber", email: "jonas@familytree.test" },
  { id: "amara", name: "Amara Osei", email: "amara@familytree.test" },
];

export type ActivityKind = "user" | "family" | "request" | "settings" | "team";

export interface Activity {
  id: string;
  kind: ActivityKind;
  /** Who did it */
  by: string;
  /** What was done, as a sentence */
  text: string;
  /** Where it can be looked at */
  href?: string;
  /** The person it was about, if it was about someone */
  about?: string;
  /** When: a moment in time for what is done in this tab, or days ago for the sample */
  at?: number;
  daysAgo?: number;
}

/** What the team did before this tab was opened. */
export const pastActivity: Activity[] = [
  {
    id: "past-pedro",
    kind: "request",
    by: "Amara Osei",
    text: "Closed the Reveal After Passing request about Pedro García: he answered that he is still here",
    href: "/admin/requests/reveal-pedro",
    about: "pedro",
    daysAgo: 20,
  },
  {
    id: "past-email",
    kind: "user",
    by: "Jonas Weber",
    text: "Changed Grace Okafor’s email, at her request",
    href: "/admin/users/grace",
    about: "grace",
    daysAgo: 34,
  },
  {
    id: "past-founder",
    kind: "family",
    by: "Jonas Weber",
    text: "Made Ruth Lindqvist the Founder of The Lindqvists",
    href: "/admin/families/lindqvist",
    about: "ruth",
    daysAgo: 47,
  },
  {
    id: "past-amara",
    kind: "team",
    by: adminName,
    text: "Invited Amara Osei to the team",
    daysAgo: 61,
  },
];
