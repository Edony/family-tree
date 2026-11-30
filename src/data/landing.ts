/**
 * Copy for the public landing page. The three concepts lay this out very
 * differently, but they all say the same thing, so the designs can be
 * compared fairly and the text can be edited in one place.
 */
import { brand } from "@/config/brand";
import type { PhotoKey } from "./photos";

export const landing = {
  cta: { start: "Start your family space", login: "Log in" },

  hero: {
    kicker: "A private home for your family's memories",
    title: "The stories that made your family, kept for the ones who come next.",
    text: `${brand.name} is a quiet, private place for your photographs, films and stories. Only the family you invite can see them.`,
    photo: "hero" as PhotoKey,
    caption: "Arthur and Margaret on their fiftieth anniversary, June 2013.",
  },

  about: {
    kicker: `What ${brand.name} is`,
    title: "Somewhere between a photo album, a diary and the kitchen table.",
    text: "Every family has a drawer of photographs nobody has labelled, and stories that only one person still remembers. Here they get a home. Add a photograph, say when it was and who was there, and write down what happened. Over the years it becomes the album your grandchildren will read.",
    points: [
      {
        title: "Photographs and films",
        text: "Kept large and beautiful, in the order they happened, from the 1960s to last Sunday.",
      },
      {
        title: "Stories",
        text: "A few lines or a few pages, in your own words, next to the pictures they belong to.",
      },
      {
        title: "People",
        text: "Every memory knows who was there, so each person in the family has a story of their own.",
      },
    ],
  },

  privacy: {
    kicker: "Private and safe",
    title: "This is your family's home, and the door is closed.",
    text: "Nothing here is public. There is nothing to follow and nobody to perform for. You invite your family by name, and you decide who sees each memory.",
    promises: [
      { title: "Nothing is public", text: "No public profiles and no search. From the outside, your family space cannot be seen at all." },
      { title: "By invitation only", text: "Only the family members you invite can come in. You can see exactly who that is at any time." },
      { title: "You choose for every memory", text: "Each memory has its own privacy level, from just you to the whole family, now or later." },
    ],
    levelsTitle: "Four levels of privacy, one for every kind of memory",
  },

  steps: {
    kicker: "How it works",
    title: "Three simple steps",
    items: [
      {
        title: "Open your family space",
        text: "Give it your family's name. It takes a minute, and it is private from the first moment.",
      },
      {
        title: "Invite your family",
        text: "Send an invitation to the people you love. Grandparents, cousins and children each get their place in the tree.",
      },
      {
        title: "Add your first memory",
        text: "Choose a photograph, say when and where it was taken, and tell the story. That is all there is to it.",
      },
    ],
  },

  children: {
    kicker: "For your children",
    title: "One day they will ask what they were like when they were small.",
    text: "First steps, first words, the drawing that stayed on the fridge for a year. Keep them in a child profile that you look after, and hand it over when they are old enough. You can even seal a letter to be opened on their eighteenth birthday.",
    photo: "landingChildren" as PhotoKey,
    caption: "Leo, on an ordinary Sunday afternoon.",
  },

  grandparents: {
    kicker: "For your grandparents",
    title: "Ask them now, while they are still here to tell you.",
    text: "Every week brings one gentle question. What was your first home like? How did you two meet? The answers are the stories nobody thought to write down, saved in their own words, for the great-grandchildren they may never meet.",
    quote: "I realised that nobody alive remembers that day but me. Now you do too.",
    quoteBy: "Margaret, 85",
    photo: "landingGrandparents" as PhotoKey,
    caption: "Margaret at home on Chestnut Street.",
  },

  closing: {
    title: "Begin your family's story today.",
    text: "It starts with one photograph.",
    photo: "landingClosing" as PhotoKey,
  },

  footer: `${brand.name} is a working name. This is a design prototype with a fictional family.`,
} as const;
