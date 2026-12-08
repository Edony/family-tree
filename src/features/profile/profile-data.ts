"use client";

import { currentPersonId, family, getPerson } from "@/data/mock-family";
import type { Person, Relationship } from "@/data/types";
import { relativesOf, type Relative } from "@/features/members/members-data";
import { useMembersStore } from "@/features/members/members-store";

/** Everything the profile page shows about one person, from the sample family or added in this tab. */
export interface Profile extends Relative {
  birthPlace?: string;
  story?: string;
  hobbies: string[];
  /** What they are to the member, when it is one of the Invite form's choices */
  kind?: Relationship;
}

/** The person, with what the family has changed on their profile in this tab. Undefined when there is no one. */
export function useProfile(id: string): Profile | undefined {
  const { added, removed, edits } = useMembersStore();
  const relative = relativesOf(added, removed, edits).find((person) => person.id === id);
  if (!relative) return undefined;
  const known = getPerson(id);
  const edit = edits[id] ?? {};
  return {
    ...relative,
    birthPlace: edit.birthPlace ?? known?.birthPlace,
    story: edit.story ?? known?.story,
    hobbies: edit.hobbies ?? known?.hobbies ?? [],
    kind: added.find((person) => person.id === id)?.relationship,
  };
}

/** One of the people a person is connected to, named from that person's side: "Mother", "Husband". */
export interface Tie {
  person: Person;
  words: string;
}

const named = (person: Person, female: string, male: string, either: string) =>
  person.gender === "female" ? female : person.gender === "male" ? male : either;

/** Parents, partner, brothers and sisters, children, grandparents and grandchildren, from the family's unions. */
export function familyOf(id: string): Tie[] {
  const { unions } = family;
  const parentsOf = (who: string) => unions.filter((union) => union.children.includes(who)).flatMap((u) => u.partners);
  const childrenOf = (who: string) =>
    unions.filter((union) => (union.partners as string[]).includes(who)).flatMap((u) => u.children);
  const people = (ids: string[]) =>
    [...new Set(ids)]
      .filter((other) => other !== id)
      .map(getPerson)
      .filter((person) => person !== undefined);

  const parents = people(parentsOf(id));
  const partners = people(
    unions.filter((union) => (union.partners as string[]).includes(id)).flatMap((union) => union.partners),
  );
  const siblings = people(unions.filter((union) => union.children.includes(id)).flatMap((union) => union.children));
  const children = people(childrenOf(id));
  const grandparents = people(parents.flatMap((parent) => parentsOf(parent.id)));
  const grandchildren = people(children.flatMap((child) => childrenOf(child.id)));

  return [
    ...partners.map((person) => ({ person, words: named(person, "Wife", "Husband", "Partner") })),
    ...parents.map((person) => ({ person, words: named(person, "Mother", "Father", "Parent") })),
    ...siblings.map((person) => ({ person, words: named(person, "Sister", "Brother", "Sibling") })),
    ...children.map((person) => ({ person, words: named(person, "Daughter", "Son", "Child") })),
    ...grandparents.map((person) => ({ person, words: named(person, "Grandmother", "Grandfather", "Grandparent") })),
    ...grandchildren.map((person) => ({
      person,
      words: named(person, "Granddaughter", "Grandson", "Grandchild"),
    })),
  ];
}

/** Children under 16 have no account, so they take over their profile only from then. */
export function sixteenOn(birthDate: string | undefined): string | null {
  if (!birthDate) return null;
  return `${Number(birthDate.slice(0, 4)) + 16}${birthDate.slice(4)}`;
}

export const isYou = (id: string) => id === currentPersonId;
