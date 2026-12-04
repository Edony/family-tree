/**
 * What the family has been doing around the memories, while there is no back end: memories left for one person,
 * and the questions that help someone start writing. All of it is invented.
 */

/** A memory someone kept for one person, opened on a day they chose. */
export interface Kept {
  id: string;
  /** Id of the person who left it */
  from: string;
  /** YYYY-MM-DD */
  opensOn: string;
  /** The words they wrote on the outside */
  note: string;
}

/** Opened for Clara this week: it waits for her on Home until she looks. */
export const waitingForYou: Kept | null = {
  id: "for-clara",
  from: "eleanor",
  opensOn: "2026-12-01",
  note: "For Clara, who kept us all together.",
};

/** Still closed. Thomas chose to let Clara know that it is coming, and when. */
export const comingForYou: Kept | null = {
  id: "christmas-letter",
  from: "thomas",
  opensOn: "2026-12-24",
  note: "",
};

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
