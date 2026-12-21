import { currentPersonId } from "./mock-family";

/**
 * What the family did that concerns Clara, while there is no back end. All of it is invented. Each one says how
 * many minutes ago it happened, so the sample always reads as recent: today, this week and earlier.
 */

export type NoticeKind =
  /** Someone Clara invited joined the family */
  | "joined"
  /** A new memory Clara can see */
  | "memory"
  /** Someone wrote under one of Clara's memories */
  | "comment"
  /** One or more people left a heart on one of Clara's memories */
  | "hearts"
  /** A memory kept for Clara opened on its day */
  | "opened"
  /** A memory left for Clara after its author's passing */
  | "left"
  /** Someone chose Clara as one of their trusted contacts */
  | "trusted"
  /** A trusted contact, named, reported that Clara has passed away, in Reveal After Passing */
  | "report"
  /** Someone asked Clara a question, to answer with a memory */
  | "asked";

export interface Notice {
  id: string;
  kind: NoticeKind;
  /** Minutes ago */
  ago: number;
  /** Ids of the people it is about, the first one shown */
  from: string[];
  /** Id of the memory it is about */
  memory?: string;
  /** For a comment: what they wrote. For a question: the question. */
  quote?: string;
  /** Already read in the sample */
  read?: boolean;
}

const HOUR = 60;
const DAY = 24 * HOUR;

const forClara: Notice[] = [
  { id: "n-report", kind: "report", ago: 40, from: ["hannah"] },
  { id: "n-moon", kind: "memory", ago: 2 * HOUR, from: ["thomas"], memory: "moon-landing" },
  { id: "n-asked", kind: "asked", ago: 4 * HOUR, from: ["thomas"], quote: "What was Lucy like as a baby?" },
  { id: "n-hearts-lucy", kind: "hearts", ago: 5 * HOUR, from: ["daniel", "hannah"], memory: "lucy-born" },
  {
    id: "n-star",
    kind: "comment",
    ago: DAY + 3 * HOUR,
    from: ["eleanor"],
    memory: "nativity",
    quote: "She practised that one line all week in my kitchen.",
  },
  {
    id: "n-first-morning",
    kind: "opened",
    ago: DAY + 6 * HOUR,
    from: ["daniel"],
    memory: "lucy-first-morning",
    read: true,
  },
  { id: "n-trusted", kind: "trusted", ago: 3 * DAY, from: ["thomas"], read: true },
  { id: "n-eleanor-75", kind: "memory", ago: 4 * DAY, from: ["hannah"], memory: "eleanor-75", read: true },
  { id: "n-maman", kind: "left", ago: 6 * DAY, from: ["helene"], memory: "maman-for-clara", read: true },
  { id: "n-for-clara", kind: "opened", ago: 7 * DAY, from: ["eleanor"], memory: "for-clara", read: true },
  {
    id: "n-orchard",
    kind: "comment",
    ago: 10 * DAY,
    from: ["daniel"],
    memory: "orchard-wedding",
    quote: "I still have the ribbon from your hair.",
    read: true,
  },
  {
    id: "n-hearts-lyon",
    kind: "hearts",
    ago: 12 * DAY,
    from: ["thomas", "eleanor", "hannah"],
    memory: "lyon-arrive",
    read: true,
  },
  { id: "n-cardigan", kind: "memory", ago: 15 * DAY, from: ["eleanor"], memory: "good-cardigan", read: true },
  { id: "n-hannah", kind: "joined", ago: 20 * DAY, from: ["hannah"], read: true },
];

/** Hannah's, with the member demo account: what the family did around her memories, and nothing of Clara's. */
const forHannah: Notice[] = [
  {
    id: "h-sunday",
    kind: "comment",
    ago: 3 * HOUR,
    from: ["clara"],
    memory: "sunday-lunch",
    quote: "The roast potatoes were the best yet. Same again next week?",
  },
  { id: "h-hearts-theo", kind: "hearts", ago: 9 * HOUR, from: ["clara", "eleanor", "thomas"], memory: "theo-and-dad" },
  { id: "h-film", kind: "memory", ago: 2 * DAY, from: ["clara"], memory: "lucy-and-grandma-film", read: true },
  { id: "h-trusted", kind: "trusted", ago: 5 * DAY, from: ["clara"], read: true },
  { id: "h-moon", kind: "memory", ago: 9 * DAY, from: ["thomas"], memory: "moon-landing", read: true },
];

/** What concerns the member signed in. */
export const notices: Notice[] = currentPersonId === "hannah" ? forHannah : forClara;
