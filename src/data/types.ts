export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  maidenName?: string;
  /** YYYY-MM-DD */
  birthDate: string;
  birthPlace: string;
  /** YYYY-MM-DD, only for someone who has died */
  deathDate?: string;
  /** 1 is the oldest generation */
  generation: number;
  photo: string;
  about: string;
}

/** A couple and the children they have together. */
export interface Union {
  partners: [string, string];
  /** YYYY-MM-DD */
  marriedOn?: string;
  children: string[];
}

export type MemoryKind = "photo" | "story" | "letter";

export interface Photo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** How much of the date the family knows. "around" is a guess at the year: "Around 1975". */
export type DateKnown = "day" | "month" | "year" | "around";

/**
 * Who can see a memory: only its author, the whole family, the people it is for once a chosen day comes,
 * or the people it is for after its author has passed away.
 */
export type Privacy = "me" | "family" | "on-date" | "after-passing";

/** For a memory kept sealed until a day, or until after its author's passing. */
export interface Reveal {
  /** YYYY-MM-DD, the day it opens. Only for "on-date". */
  opensOn?: string;
  /** The whole family, or the ids of the people it is for */
  to: "family" | string[];
  /** Until it opens, they see that something is waiting and when. Otherwise it is a surprise. */
  tell: boolean;
}

export interface Video {
  src: string;
  name: string;
  seconds: number;
}

export interface Memory {
  id: string;
  kind: MemoryKind;
  title: string;
  /** When it happened, YYYY-MM-DD. Not when it was added. An unknown month or day is written 01. */
  eventDate: string;
  dateKnown: DateKnown;
  privacy: Privacy;
  reveal?: Reveal;
  place?: string;
  /** Ids of the people in it */
  people: string[];
  text: string;
  photo?: Photo;
  /** More photos of the same moment, after the first */
  photos?: Photo[];
  /** One video at most */
  video?: Video;
  /** Id of the person who added it */
  addedBy: string;
  /** YYYY-MM-DD */
  addedOn: string;
}

export interface Family {
  id: string;
  name: string;
  people: Person[];
  unions: Union[];
  memories: Memory[];
}
