/**
 * Concept F, The Old House: real photographs of a real old house. The
 * family's own pictures hang inside the frames that are really on the
 * hallway wall, the guestbook writes itself, and the old prints from the
 * chest in the attic each have their story.
 *
 * Every position is in % of the room photograph (left, top, width, height),
 * so the pictures stay in their frames at any screen size.
 */
import type { PhotoKey } from "@/data/photos";

/** The part of a room photo that must stay in view: x, y, width, height in %. */
export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One of the family's photographs, placed inside a frame in the room. */
export interface Placed {
  photo: PhotoKey;
  left: number;
  top: number;
  w: number;
  h: number;
  shape?: "rect" | "oval";
  /** "tintype" for the very old silver portraits, "card" for a portrait printed on a white card. */
  finish?: "print" | "tintype" | "card";
  /** Whose picture it is, or what it shows, for the story card. */
  title: string;
  text: string;
}

/** A small glowing point on a real object in the room. */
export interface Spot {
  x: number;
  y: number;
  title: string;
  text: string;
}

export interface Room {
  id: string;
  name: string;
  /** A few words, on the brass plate. */
  line: string;
  src: string;
  width: number;
  height: number;
  crop: Crop;
  cropPhone: Crop;
  placed?: Placed[];
  spots?: Spot[];
  /** Thin wires that hang in front of the frames, drawn back on top: x, from y, to y (%). */
  wires?: [number, number, number][];
}

export const rooms: Room[] = [
  {
    id: "hallway",
    name: "The hallway",
    line: "Every face on this wall has a story.",
    src: "/photos/house/hallway.jpg",
    width: 2400,
    height: 3600,
    crop: { x: 0, y: 2, w: 100, h: 58 },
    cropPhone: { x: 8, y: 2, w: 66, h: 58 },
    wires: [
      [31.9, 0, 41],
      [77.5, 0, 41],
    ],
    placed: [
      {
        photo: "wedding1963b",
        left: 12.1,
        top: 4.1,
        w: 27.9,
        h: 25.2,
        title: "The wedding, June 1963",
        text: "It rained all day. Arthur held the umbrella over Margaret and got soaked to the bone. Not one complaint.",
      },
      {
        photo: "margaret",
        left: 48.6,
        top: 6.7,
        w: 18.75,
        h: 14.6,
        title: "Margaret",
        text: "Grandmother, gardener, keeper of the apple cake recipe. Born 1941.",
      },
      {
        photo: "leo",
        left: 77.3,
        top: 14.3,
        w: 4.85,
        h: 4.9,
        title: "Leo",
        text: "The youngest. Eight years old, and convinced the tomatoes are his.",
      },
      {
        photo: "arthur",
        left: 47.7,
        top: 25.1,
        w: 18.8,
        h: 7.9,
        shape: "oval",
        title: "Arthur",
        text: "Boatbuilder, early riser, teller of long stories. 1938 – 2019.",
      },
      {
        photo: "anniversary2013",
        left: 76.4,
        top: 23.3,
        w: 23.6,
        h: 12.0,
        title: "Fifty years, 2013",
        text: "They asked for the party at home instead, and danced in the kitchen until midnight.",
      },
      {
        photo: "walk",
        left: 0,
        top: 35.6,
        w: 23.7,
        h: 21.7,
        title: "Sunday walks",
        text: "Grandpa and Sofia, the same field every Sunday, the same questions about every bird.",
      },
      {
        photo: "helenHome1966",
        left: 52.9,
        top: 36.5,
        w: 14.8,
        h: 11.9,
        title: "Bringing Helen home, 1966",
        text: "Wrapped in the yellow blanket her great-grandmother knitted.",
      },
      {
        photo: "sofia",
        left: 47.3,
        top: 52.4,
        w: 9.6,
        h: 5.1,
        title: "Sofia",
        text: "The granddaughter who asked Grandpa to build a birdhouse, and got a proper one.",
      },
      {
        photo: "table2025",
        left: 65.4,
        top: 52.7,
        w: 15.6,
        h: 8.5,
        title: "All of us, 2025",
        text: "The first time in six years we were all at one table.",
      },
    ],
  },
  {
    id: "attic",
    name: "The attic",
    line: "Great-grandmother's chest, 1857.",
    src: "/photos/house/attic.jpg",
    width: 2400,
    height: 3600,
    crop: { x: 0, y: 30, w: 100, h: 62 },
    cropPhone: { x: 18, y: 20, w: 71, h: 76 },
  },
];

/** Three of the old prints from inside the chest, with what is written about them. */
export const chestPrints: {
  photo: PhotoKey;
  caption: string;
  title: string;
  text: string;
}[] = [
  {
    photo: "wedding1963c",
    caption: "June 1963",
    title: "The wedding, June 1963",
    text: "Margaret's sister took this one and cut off the church. She was never asked to hold the camera again.",
  },
  {
    photo: "dance1961",
    caption: "The Grange Hall",
    title: "The autumn dance, 1961",
    text: "She walked across the floor, took the punch out of his hand and asked him to ask her. In her sister's shoes.",
  },
  {
    photo: "chestnut1968",
    caption: "Chestnut St.",
    title: "Chestnut Street, 1968",
    text: "The porch leaned a little to the left. Arthur said he would fix it, and never did, and nobody minded.",
  },
];

/** The guestbook on the hall table: two blank pages of a real book. */
export const guestbook: Room = {
  id: "guestbook",
  name: "The guestbook",
  line: "",
  src: "/photos/house/guestbook.jpg",
  width: 2400,
  height: 1600,
  crop: { x: 0, y: 4, w: 100, h: 92 },
  cropPhone: { x: 59, y: 8, w: 32, h: 70 },
};

/** What the family wrote in it, page by page: where each entry sits, in % of the photo. */
export const entries: {
  left: number;
  top: number;
  when: string;
  text: string;
  by: string;
  tilt: number;
}[] = [
  {
    left: 34.5,
    top: 15,
    when: "Christmas 1964",
    text: "Our first one in the flat above the bakery. Arthur burnt the potatoes.",
    by: "M.",
    tilt: -1.2,
  },
  {
    left: 34.5,
    top: 38,
    when: "November 1975",
    text: "Tom fell in the lake. In November.",
    by: "Helen",
    tilt: 0.8,
  },
  {
    left: 34.5,
    top: 60,
    when: "June 1988",
    text: "Helen graduated today. Dad says he had something in his eye.",
    by: "Tom",
    tilt: -0.6,
  },
  {
    left: 63.8,
    top: 14,
    when: "September 1992",
    text: "Married under the apple trees. It did not rain.",
    by: "Daniel",
    tilt: 0.6,
  },
  {
    left: 63.8,
    top: 37,
    when: "March 1995",
    text: "Sofia came home today, in the snow.",
    by: "Grandma",
    tilt: -1,
  },
  {
    left: 63.8,
    top: 59,
    when: "August 2025",
    text: "All of us at one table. Let us not wait six years again.",
    by: "M.",
    tilt: 1,
  },
];

/** The key, at the end. */
export const key = { src: "/photos/house/key.jpg", width: 1600, height: 2396 };

export const house = {
  title: "Every face on this wall has a *story*.",
  cta: "Start your family's house",
  login: "Log in",
  guestbook: {
    title: "Everyone who came *wrote it down*.",
  },
  chest: {
    title: "Great-grandmother's *chest*.",
    text: "The photographs nobody threw away are still inside.",
  },
  closing: {
    title: "The key is *yours*.",
    text: "Every family has a house like this. Keep yours, before the walls forget.",
  },
};

/** Where the room photographs come from. All under the Unsplash License. */
export const credits = [
  {
    room: "Hallway",
    author: "Mika Ruusunen",
    source:
      "https://unsplash.com/photos/brown-wooden-chairs-and-table-buwRAOi-70w",
  },
  {
    room: "Attic",
    author: "Maksim Shutov",
    source:
      "https://unsplash.com/photos/sunlight-illuminates-an-antique-chest-near-a-window-T6D6nDR6yas",
  },
  {
    room: "Guestbook",
    author: "Markus Spiske",
    source: "https://unsplash.com/photos/unwritten-notebook-pages-ooidQxRACPA",
  },
  {
    room: "Key",
    author: "Everyday basics",
    source:
      "https://unsplash.com/photos/black-and-silver-skeleton-key-GJY1eAw6tn8",
  },
];
