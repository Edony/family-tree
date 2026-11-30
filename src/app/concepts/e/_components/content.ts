/**
 * Copy and choices for concept E only. The family, the memories and the
 * photographs still come from the shared mock data, so concept E tells the
 * same family story as the other concepts, just in its own way.
 */
import type { PhotoKey } from "@/data/photos";

export const hero = {
  /** Read by screen readers as the page title. */
  motto: "The stories that make us family",
  /**
   * The timeline wheel in the hero, oldest first. Under it, the words that
   * belong to the memory in the middle, in the voice of whoever was there.
   */
  memories: [
    { photo: "dance1961", year: 1961, caption: "The first dance", quote: "The best thing that ever happened to me happened because somebody else was brave.", by: "Grandpa Arthur" },
    { photo: "wedding1963", year: 1963, caption: "Just married", quote: "In this family, we have never once waited for the weather.", by: "Margaret's father" },
    { photo: "helenHome1966", year: 1966, caption: "Bringing Helen home", quote: "We brought you home wrapped in the yellow blanket your great-grandmother knitted.", by: "Grandma Margaret" },
    { photo: "chestnut1968", year: 1968, caption: "Our first porch", quote: "It leaned a little to the left. So did we, laughing, the day we got the keys.", by: "Grandma Margaret" },
    { photo: "lake1975", year: 1975, caption: "Summers at the lake", quote: "He caught nothing all day and called it the best day of the summer.", by: "Helen" },
    { photo: "graduation1988", year: 1988, caption: "First in the family", quote: "Mum cried through the whole ceremony. Dad said he had something in his eye.", by: "Helen" },
    { photo: "sofia1995", year: 1995, caption: "Ten tiny toes", quote: "You arrived two weeks early, in the last snowstorm of the winter.", by: "Helen" },
    { photo: "workshop2003", year: 2003, caption: "Grandpa's workshop", quote: "Measure twice, cut once, and never rush the glue.", by: "Grandpa Arthur" },
    { photo: "anniversary2013", year: 2013, caption: "Fifty years", quote: "They asked for the party at home, and danced in the kitchen until midnight.", by: "Tom" },
    { photo: "table2025", year: 2025, caption: "All of us", quote: "For the first time in six years, all of us were in the same place.", by: "Sofia" },
  ] as { photo: PhotoKey; year: number; caption: string; quote: string; by: string }[],
  everyMs: 4600,
};

export type Stop =
  | {
      kind: "memory";
      memoryId: string;
      /** Overrides the memory's own cover photo. */
      photo?: PhotoKey;
      /** A short chapter name shown above the year. */
      chapter: string;
    }
  | {
      kind: "remembrance";
      personId: string;
      year: number;
      chapter: string;
      title: string;
      text: string;
    }
  | {
      kind: "sealed";
      memoryId: string;
      year: number;
      chapter: string;
    };

/** The short thread on the landing page. */
export const landingThread = {
  title: "From a dance in 1961 to a table full of *grandchildren*.",
  stops: [
    { kind: "memory", memoryId: "the-dance-1961", chapter: "Where it began" },
    { kind: "memory", memoryId: "bringing-helen-home-1966", chapter: "A family" },
    { kind: "memory", memoryId: "fifty-years-2013", chapter: "Fifty years" },
    { kind: "memory", memoryId: "one-table-2025", chapter: "All of us" },
  ] satisfies Stop[],
  more: "See the whole timeline",
};

/** The whole thread, on the Timeline page inside. */
export const thread = {
  title: "Our family, one *thread*.",
  text: "Every memory is tied to the one before it, with everyone who was there, at the age they were. Scroll slowly.",
  stops: [
    { kind: "memory", memoryId: "the-dance-1961", chapter: "Where it began" },
    { kind: "memory", memoryId: "wedding-day-1963", chapter: "A promise" },
    { kind: "memory", memoryId: "bringing-helen-home-1966", chapter: "A family" },
    { kind: "memory", memoryId: "the-lake-1975", chapter: "Summers" },
    { kind: "memory", memoryId: "sofia-arrives-1995", chapter: "A new generation" },
    { kind: "memory", memoryId: "grandpas-workshop-2003", chapter: "Passing it on" },
    { kind: "memory", memoryId: "fifty-years-2013", chapter: "Fifty years" },
    {
      kind: "remembrance",
      personId: "arthur",
      year: 2019,
      chapter: "In loving memory",
      title: "Arthur Calloway",
      text: "He is not in the photographs after this one. But his stories are still here, in his own words, for the grandchildren who were too small to remember him.",
    },
    { kind: "memory", memoryId: "tomatoes-2022", chapter: "Still growing" },
    { kind: "memory", memoryId: "one-table-2025", chapter: "All of us" },
    { kind: "sealed", memoryId: "letter-for-leo-2024", year: 2036, chapter: "Not yet" },
  ] satisfies Stop[],
};

/** The family album: two piles of prints, one photograph at a time in between. */
export const album = {
  title: "The family *album*.",
  /** Each photograph, and what is written under it in the album. */
  photos: [
    { photo: "margaretAtHome", caption: "Grandma, in her chair" },
    { photo: "dance1961", caption: "The Grange Hall dance, 1961" },
    { photo: "wedding1963c", caption: "Our wedding, in the rain, 1963" },
    { photo: "chestnut1968", caption: "Chestnut Street, 1968" },
    { photo: "lake1975b", caption: "At the lake, 1975" },
    { photo: "graduation1988", caption: "First in the family, 1988" },
    { photo: "wedding1992", caption: "Under the apple trees, 1992" },
    { photo: "sofia1995", caption: "Sofia, a few hours old, 1995" },
    { photo: "afternoon2019", caption: "Dad, one good afternoon, 2019" },
    { photo: "tomatoes2022b", caption: "Leo's first tomatoes, 2022" },
    { photo: "walk", caption: "A Sunday walk" },
    { photo: "birthday2026", caption: "Eighty-five candles, 2026" },
  ] as { photo: PhotoKey; caption: string }[],
  everyMs: 2600,
};

/** The roll of film found in the attic. */
export const filmRoll = {
  title: "Found in the *attic*.",
  frames: [
    { photo: "dance1961", date: "1961-10-14" },
    { photo: "wedding1963b", date: "1963-06-15" },
    { photo: "helenHome1966", date: "1966-11-24" },
    { photo: "lake1975", date: "1975-07-19" },
    { photo: "graduation1988", date: "1988-05-21" },
    { photo: "wedding1992", date: "1992-09-12" },
    { photo: "workshop2003", date: "2003-08-09" },
    { photo: "anniversary2013", date: "2013-06-15" },
  ] as { photo: PhotoKey; date: string }[],
  everyMs: 5200,
  /** A home video for the camera. Until the file exists, the photographs play instead. */
  video: "/videos/family-home-video.mp4",
  videoDate: "'98 7 19",
};

/** Grandma's recipe, in her own hand, on an old sheet of paper. */
export const recipe = {
  title: "Some things are only *written down* once.",
  name: "Apple cake",
  subtitle: "for Sundays",
  ingredients: [
    "3 apples, the sour ones",
    "2 eggs",
    "1 cup of sugar",
    "1 cup of flour",
    "a knob of butter",
    "cinnamon, a good pinch",
    "the zest of one lemon",
  ],
  method:
    "Slice the apples thin. Beat the eggs and sugar until pale, fold in the flour, then the apples. Forty minutes in a warm oven. Let Arthur have the first piece.",
  signed: "Maggie, 1970",
  /** Added later, in another pen. */
  margin: "Leo likes it warm. H.",
  photo: "margaretAtHome" as PhotoKey,
};

export const closing = {
  title: "The next memory is *yours* to keep.",
  cta: "Start your family space",
  login: "Log in",
};
