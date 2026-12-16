import { currentPersonId } from "./mock-family";

/**
 * What the family has been doing around the memories, while there is no back end: memories left for one person,
 * the questions that help someone start writing, and the hearts and words under the memories. All of it is invented.
 */

/**
 * A memory someone kept for one person: opened on a day they chose, or given after they passed away.
 * Its id is the id of the memory.
 */
export interface Kept {
  id: string;
  /** Id of the person who left it */
  from: string;
  /** How the person opening it knows them, when the family tree tells: "Your mother" */
  who?: string;
  /** YYYY-MM-DD: the day it opens, or the day it was given after its author's passing */
  opensOn: string;
  /** The words they wrote on the outside */
  note: string;
  /** Opened long before these pages, so it is never shown waiting */
  openedBefore?: true;
}

/** Letters are Clara's alone in the sample; Hannah, signed in with the member demo account, has none. */
const forClara = <T>(kept: T): T | null => (currentPersonId === "clara" ? kept : null);

/** Opened for Clara this week: it waits for her on Home until she looks. */
export const waitingForYou: Kept | null = forClara({
  id: "for-clara",
  from: "eleanor",
  opensOn: "2026-12-01",
  note: "For Clara, who kept us all together.",
});

/** Left by Clara's mother Hélène, to be given to Clara after her passing. Clara was told by email this week. */
export const leftForYou: Kept | null = forClara({
  id: "maman-for-clara",
  from: "helene",
  who: "Your mother",
  opensOn: "2026-12-02",
  note: "",
});

/** Still closed. Thomas chose to let Clara know that it is coming, and when. */
export const comingForYou: Kept | null = forClara({
  id: "christmas-letter",
  from: "thomas",
  opensOn: "2026-12-24",
  note: "For Christmas morning",
});

/** A photograph Daniel kept for Clara, which opened this week. */
export const photoForYou: Kept | null = forClara({
  id: "lucy-first-morning",
  from: "daniel",
  opensOn: "2026-12-07",
  note: "For an ordinary day",
});

/** A few more letters for Clara: two opened years ago, one that opened this week, and two still to come. */
const moreForYou: (Kept | null)[] = (
  [
    { id: "clara-at-forty", from: "daniel", opensOn: "2022-05-06", note: "For the big one", openedBefore: true },
    { id: "tarte-tatin-properly", from: "helene", opensOn: "2019-10-13", note: "Pour ma Clara", openedBefore: true },
    { id: "sunday-before-christmas", from: "hannah", opensOn: "2026-12-13", note: "For the Sunday before Christmas" },
    { id: "for-mum", from: "lucy", opensOn: "2027-03-07", note: "For Mothering Sunday" },
    { id: "clara-birthday", from: "eleanor", opensOn: "2027-05-06", note: "For your birthday" },
  ] satisfies Kept[]
).map(forClara);

/**
 * Every letter left for Clara, opened or not: the Letters page lists them. Each one shows its opening screen
 * the first time only, and none opens before its day.
 */
export const givenToYou: Kept[] = [waitingForYou, photoForYou, leftForYou, comingForYou, ...moreForYou].filter(
  (kept) => kept !== null,
);

/** One a day, in turn: about homes, meeting, children growing up and the grandparents' stories. */
export const prompts = [
  "What was your first home like?",
  "How did you two meet?",
  "What was Lucy like on her first day at school?",
  "Which story did your grandmother always tell?",
  "Who taught you to ride a bike?",
  "What did your grandparents do on a Sunday?",
  "What was Theo's first word?",
  "What did Christmas morning look like when you were small?",
  "What did your grandfather do for work?",
  "Which song takes you straight back home?",
];

/** The people who will tell the platform when the signed-in member has passed away. None chosen yet. */
export const trustedContacts: string[] = [];

/** The members who chose the signed-in member as their trusted contact: Thomas chose Clara, and Clara chose Hannah. */
export const trustedBy: string[] =
  ({ clara: ["thomas"], hannah: ["clara"] } as Record<string, string[]>)[currentPersonId] ?? [];

/** What a member wrote under a memory: often what they remember of the same day. */
export interface Comment {
  id: string;
  memoryId: string;
  /** Id of the person who wrote it */
  by: string;
  /** YYYY-MM-DD */
  on: string;
  text: string;
}

/** The family talking about their memories. A few memories have a conversation; most have none yet. */
export const comments: Comment[] = [
  {
    id: "c-orchard-1",
    memoryId: "orchard-wedding",
    by: "eleanor",
    on: "2026-01-19",
    text: "I remember that day too. Thomas carried the cake down the garden like it was made of glass, and I could not watch.",
  },
  {
    id: "c-orchard-2",
    memoryId: "orchard-wedding",
    by: "hannah",
    on: "2026-01-20",
    text: "Theo was one and slept through the speeches in the wheelbarrow. Minh pushed him round the orchard all afternoon.",
  },
  {
    id: "c-orchard-3",
    memoryId: "orchard-wedding",
    by: "thomas",
    on: "2026-01-24",
    text: "The best day this garden has had. The trees have not stopped showing off about it since.",
  },
  {
    id: "c-wedding-1",
    memoryId: "wedding",
    by: "daniel",
    on: "2026-02-09",
    text: "Dad, did the car get back by six?",
  },
  {
    id: "c-wedding-2",
    memoryId: "wedding",
    by: "thomas",
    on: "2026-02-09",
    text: "Ten past. We never told Uncle Ron.",
  },
  {
    id: "c-power-cut-1",
    memoryId: "power-cut",
    by: "daniel",
    on: "2026-04-03",
    text: "I still think those were the best sausages I have ever eaten. Lucy, ask Grandma about the coat hanger.",
  },
  {
    id: "c-power-cut-2",
    memoryId: "power-cut",
    by: "eleanor",
    on: "2026-04-05",
    text: "The coat hanger was your father's idea. The fire brigade was nearly mine.",
  },
  {
    id: "c-theo-born-1",
    memoryId: "theo-born",
    by: "eleanor",
    on: "2026-04-04",
    text: "Minh rang us at half past four and could not say a single word. We knew from the breathing.",
  },
  {
    id: "c-eleanor-75-1",
    memoryId: "eleanor-75",
    by: "clara",
    on: "2026-06-04",
    text: "Lucy gave the hug. She says it was very long on purpose.",
  },
  {
    id: "c-sunday-lunch-1",
    memoryId: "sunday-lunch",
    by: "thomas",
    on: "2026-11-23",
    text: "I carved, and there were not that many potatoes.",
  },
  {
    id: "c-sunday-lunch-2",
    memoryId: "sunday-lunch",
    by: "daniel",
    on: "2026-11-23",
    text: "There were twenty-two. Theo counted the tray.",
  },
  {
    id: "c-first-christmas-1",
    memoryId: "first-christmas",
    by: "daniel",
    on: "2026-02-22",
    text: "The hen is in the loft. I checked. It still frightens me a little.",
  },
];

/** Who has given a memory a heart. One each: a second tap takes it back. Only members with an account can. */
export const hearts: Record<string, string[]> = {
  "orchard-wedding": ["eleanor", "thomas", "hannah", "daniel"],
  wedding: ["daniel", "hannah", "clara"],
  "power-cut": ["daniel", "eleanor", "thomas", "clara"],
  "theo-born": ["eleanor", "thomas", "clara"],
  "eleanor-75": ["daniel", "hannah", "clara", "thomas"],
  "sunday-lunch": ["eleanor", "thomas"],
  "first-christmas": ["eleanor"],
  "lucy-born": ["eleanor", "thomas", "hannah"],
  "week-by-the-sea": ["clara"],
};
