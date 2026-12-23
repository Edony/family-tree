import type { Keeping } from "./editor-state";

interface Words {
  /** An example of a title */
  title: string;
  /** The words under the title: what they are called, what to write there, and how it could start */
  story: { label: string; optional?: boolean; hint: string; example: string };
  when: string;
  where: { label: string; example: string };
  who: string;
}

const memory: Words = {
  title: "Grandma’s garden in summer",
  story: {
    label: "The story",
    optional: true,
    hint: "What happened, who was there, what you remember.",
    example: "Start with what you remember most",
  },
  when: "When did it happen?",
  where: { label: "Where it happened", example: "e.g. Whitstable, Kent" },
  who: "Who is in it?",
};

/** What the fields ask, and their examples, for each kind of memory. The recipe's examples are all of one recipe. */
export const kindWords: Record<Keeping | "letter", Words> = {
  memory,
  recipe: {
    title: "Grandma’s Yorkshire puddings",
    story: {
      label: "The story",
      optional: true,
      hint: "When you have it, and what makes it yours.",
      example: "Every Sunday, straight from the oven",
    },
    when: "Since when has the family made it?",
    where: { label: "Where it comes from", example: "e.g. Grandma’s kitchen" },
    who: "Who makes it?",
  },
  diary: {
    title: "The night before the wedding",
    story: {
      label: "The page",
      hint: "Copy it as it was written, or say what the day was.",
      example: "Saturday. I can’t sleep",
    },
    when: "When was it written?",
    where: { label: "Where it was written", example: "e.g. At home, Canterbury" },
    who: "Who is in it?",
  },
  voice: {
    title: "How Grandpa met Grandma",
    story: {
      label: "The story",
      optional: true,
      hint: "What they talk about, in a few words.",
      example: "Grandpa tells it again, and this time we pressed record",
    },
    when: "When did it happen?",
    where: { label: "Where it happened", example: "e.g. The village fete" },
    who: "Who is in it?",
  },
  letter: {
    ...memory,
    title: "For Lucy, on her birthday",
    story: { label: "The letter", hint: "What you want them to read on the day it opens.", example: "Dear Lucy," },
  },
};
