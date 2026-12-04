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

export interface Memory {
  id: string;
  kind: MemoryKind;
  title: string;
  /** When it happened, YYYY-MM-DD. Not when it was added. */
  eventDate: string;
  place?: string;
  /** Ids of the people in it */
  people: string[];
  text: string;
  photo?: Photo;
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
