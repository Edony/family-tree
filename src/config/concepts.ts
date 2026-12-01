/** The design concepts and the five page types every concept shows. */

export type ConceptId = "a" | "b" | "c" | "d" | "e" | "f";
export type PageId = "landing" | "home" | "timeline" | "memory" | "tree";

export interface Concept {
  id: ConceptId;
  letter: string;
  name: string;
  summary: string;
  description: string;
  typography: string;
  navigation: string;
  /** A few colours for the preview card on the root page. */
  swatches: string[];
  preview: { background: string; ink: string; accent: string };
  /** Optional line shown on the overview, e.g. why this concept was added. */
  note?: string;
  /** The pages this concept has so far. Leave out when it has all five. */
  pages?: PageId[];
}

export const concepts: Concept[] = [
  {
    id: "a",
    letter: "A",
    name: "The Album",
    summary: "A printed family album",
    description:
      "Warm paper, serif type and photographs mounted like prints. It reads like a book the family wrote together: calm, editorial, with plenty of white space.",
    typography: "Fraunces and Source Serif",
    navigation: "A centred masthead, like the title page of a book",
    swatches: ["#f4eee2", "#fbf8f1", "#d9ceba", "#8a3b2b", "#2b2420"],
    preview: { background: "#f4eee2", ink: "#2b2420", accent: "#8a3b2b" },
  },
  {
    id: "b",
    letter: "B",
    name: "The Living Room",
    summary: "Modern and light",
    description:
      "Soft rounded cards, a friendly sans serif and one calm green. The most familiar of the three: everything has a clear place and a big, obvious button.",
    typography: "Plus Jakarta Sans",
    navigation: "A sidebar on desktop, a tab bar on the phone",
    swatches: ["#f6f5f0", "#ffffff", "#e2efe9", "#2f6b5e", "#1d2927"],
    preview: { background: "#f6f5f0", ink: "#1d2927", accent: "#2f6b5e" },
  },
  {
    id: "c",
    letter: "C",
    name: "The Gallery",
    summary: "Photo first",
    description:
      "Edge to edge photographs on a warm, dark background, like an evening slideshow at home. The interface steps back and the words sit quietly around the pictures.",
    typography: "Outfit",
    navigation: "A small floating dock at the bottom of the screen",
    swatches: ["#14110f", "#201c19", "#3a342e", "#e9b872", "#f5efe6"],
    preview: { background: "#14110f", ink: "#f5efe6", accent: "#e9b872" },
  },
  {
    id: "d",
    letter: "D",
    name: "The Heirloom",
    summary: "Heritage and home",
    description:
      "Deep forest green, warm cream and a thread of gold. Classic serif headings over a clean modern sans, with photographs framed in soft arches. Calm, rooted and made to last.",
    typography: "Cormorant Garamond and DM Sans",
    navigation: "A forest green bar across the top",
    swatches: ["#1f3b2d", "#f6f1e4", "#ebe2cf", "#b08d4a", "#22302a"],
    preview: { background: "#1f3b2d", ink: "#f6f1e4", accent: "#d9bf87" },
    note: "Added after the client's feedback on colour and feel",
  },
  {
    id: "e",
    letter: "E",
    name: "The Thread",
    summary: "One golden thread through the generations",
    description:
      "A family film playing softly behind changing words, photographs pinned to a clothesline that sways as you scroll, and a gold thread that ties sixty-five years of memories together. Emotional first, quiet everywhere else.",
    typography: "Playfair Display, Hanken Grotesk, Caveat and Pinyon Script",
    navigation: "Three tabs inside: Home, Timeline and Family tree (a bar at the bottom on the phone)",
    swatches: ["#0e1f17", "#173a2a", "#f3ecdf", "#a9653f", "#c9a45c"],
    preview: { background: "#0e1f17", ink: "#f3ecdf", accent: "#e2c98f" },
    note: "New direction: landing page, then Home, Timeline and Family tree inside",
    pages: ["landing", "home", "timeline", "tree"],
  },
  {
    id: "f",
    letter: "F",
    name: "The Old House",
    summary: "Real photographs of a real old house",
    description:
      "Old-time browns, off-white linen and a real old house: a hallway wall of old frames with the family's own photographs in them, the guestbook on the hall table writing itself, the real chest in the attic with the old prints from inside it, and the old house key laid on linen at the end.",
    typography: "IM Fell DW Pica, Sorts Mill Goudy, Special Elite and La Belle Aurore",
    navigation: "A linen header with the rooms in words, ruled off like a printed page (at the bottom on the phone)",
    swatches: ["#26170f", "#3a2418", "#5b3a22", "#b8893f", "#f2ece1"],
    preview: { background: "#3a2418", ink: "#f6eedc", accent: "#e0bf7a" },
    note: "Newest: old-time browns, landing page and the three rooms inside",
    pages: ["landing", "home", "timeline", "tree"],
  },
];

export const pages: { id: PageId; label: string }[] = [
  { id: "landing", label: "Landing" },
  { id: "home", label: "Home" },
  { id: "timeline", label: "Timeline" },
  { id: "memory", label: "Memory" },
  { id: "tree", label: "Family tree" },
];

/** The pages a concept has built so far. */
export function conceptPages(id: ConceptId): { id: PageId; label: string }[] {
  const concept = concepts.find((c) => c.id === id);
  if (!concept?.pages) return pages;
  return pages.filter((page) => concept.pages!.includes(page.id));
}

/** True when the concept has this page type. */
export function conceptHasPage(id: ConceptId, page: PageId): boolean {
  return conceptPages(id).some((p) => p.id === page);
}

/** Builds the URL of a page inside a concept. */
export function conceptHref(concept: ConceptId, page: PageId = "landing", memoryId?: string): string {
  const base = `/concepts/${concept}`;
  if (page === "landing") return base;
  if (page === "memory" && memoryId) return `${base}/memory/${memoryId}`;
  return `${base}/${page}`;
}

/** Reads the concept and page type back out of a pathname. */
export function parseConceptPath(pathname: string): { concept: ConceptId; page: PageId; rest: string } | null {
  const match = pathname.match(/^\/concepts\/([a-f])(\/.*)?$/);
  if (!match) return null;
  const rest = match[2] ?? "";
  const segment = rest.split("/")[1] ?? "";
  const page = (pages.find((p) => p.id === segment)?.id ?? "landing") as PageId;
  return { concept: match[1] as ConceptId, page, rest };
}
