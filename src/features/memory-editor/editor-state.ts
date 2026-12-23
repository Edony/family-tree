import { memoryLimits } from "@/config/memory";
import { currentPersonId } from "@/data/mock-family";
import type { DateKnown, Memory, Photo, Privacy } from "@/data/types";
import { aMoment } from "@/lib/a-moment";

export type Upload = "uploading" | "done" | "failed";

export interface PhotoItem {
  key: string;
  src: string;
  /** The file's own name, for messages about it */
  name: string;
  state: Upload;
  /** 0 to 1 */
  progress: number;
  /** Chosen on this device in this visit, so its address is freed when it goes */
  local: boolean;
  /** Its size, once known: a photo from the device is measured after it is chosen */
  width?: number;
  height?: number;
}

export interface VideoItem extends Omit<PhotoItem, "key"> {
  seconds: number;
}

/** A recording made or chosen for a memory */
export interface VoiceItem {
  src: string;
  name: string;
  seconds: number;
  local: boolean;
}

/** What the member is keeping. "memory" is a photo, a film or a story, told by what is added to it. */
export type Keeping = "memory" | "recipe" | "diary" | "voice";

/** Everything the page holds while a member writes. Kept as the fields show it, turned into a Memory on save. */
export interface Draft {
  keeping: Keeping;
  title: string;
  text: string;
  /** For a recipe: how many it feeds, and one ingredient or one step to a line */
  serves: string;
  ingredients: string;
  steps: string;
  voice: VoiceItem | null;
  photos: PhotoItem[];
  video: VideoItem | null;
  dateKnown: DateKnown;
  /** YYYY-MM-DD, for an exact day */
  day: string;
  /** "1" to "12" */
  month: string;
  year: string;
  place: string;
  people: string[];
  privacy: Privacy;
  /** YYYY-MM-DD, for "on-date" */
  opensOn: string;
  /** The whole family, or only the people chosen in `recipients` */
  to: "family" | "chosen";
  recipients: string[];
  /** "on-date": let them know something is waiting, or keep it a surprise */
  tell: boolean;
}

export type Problems = Partial<
  Record<"title" | "content" | "year" | "month" | "day" | "opensOn" | "recipients" | "uploads", string>
>;

/**
 * A new memory, with the title and the person it was asked for, if any, already in it.
 * A letter is sealed from the start, for the people the writer chooses, opened on a day they pick.
 */
export function emptyDraft(title = "", about?: string, letter = false, voice = false): Draft {
  return {
    keeping: voice ? "voice" : "memory",
    title,
    text: "",
    serves: "",
    ingredients: "",
    steps: "",
    voice: null,
    photos: [],
    video: null,
    dateKnown: "year",
    day: "",
    month: "",
    year: "",
    place: "",
    people: about && about !== currentPersonId ? [currentPersonId, about] : [currentPersonId],
    privacy: letter ? "on-date" : "family",
    opensOn: "",
    to: letter ? "chosen" : "family",
    recipients: [],
    tell: true,
  };
}

/** An existing memory, as the page shows it for editing. */
export function draftOf(memory: Memory): Draft {
  const photos = memory.photo ? [memory.photo, ...(memory.photos ?? [])] : [];
  const reveal = memory.reveal;
  const kept = memory.writtenAs ?? memory.kind;
  return {
    keeping: kept === "recipe" || kept === "diary" || kept === "voice" ? kept : "memory",
    title: memory.title,
    text: memory.text,
    serves: memory.recipe?.serves ?? "",
    ingredients: memory.recipe?.ingredients.join("\n") ?? "",
    steps: memory.recipe?.steps.join("\n") ?? "",
    voice: memory.voice
      ? { ...memory.voice, name: "The recording", local: memory.voice.src.startsWith("blob:") }
      : null,
    photos: photos.map((photo) => ({
      key: photo.src,
      src: photo.src,
      name: photo.alt,
      width: photo.width,
      height: photo.height,
      state: "done",
      progress: 1,
      local: photo.src.startsWith("blob:"),
    })),
    video: memory.video
      ? { ...memory.video, state: "done", progress: 1, local: memory.video.src.startsWith("blob:") }
      : null,
    dateKnown: memory.dateKnown,
    day: memory.dateKnown === "day" ? memory.eventDate : "",
    month: String(Number(memory.eventDate.slice(5, 7))),
    year: memory.eventDate.slice(0, 4),
    place: memory.place ?? "",
    people: memory.people,
    privacy: memory.privacy,
    opensOn: reveal?.opensOn ?? "",
    to: !reveal || reveal.to === "family" ? "family" : "chosen",
    recipients: reveal && reveal.to !== "family" ? reveal.to : [],
    tell: reveal?.tell ?? true,
  };
}

const pad = (n: string) => n.padStart(2, "0");

/** The date as it is kept, YYYY-MM-DD, with 01 for what is not known. Empty while the year is missing. */
export function eventDateOf(draft: Draft): string {
  if (draft.dateKnown === "day") return draft.day;
  if (!/^\d{4}$/.test(draft.year)) return "";
  const month = draft.dateKnown === "month" && draft.month ? pad(draft.month) : "01";
  return `${draft.year}-${month}-01`;
}

const linesOf = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** Nothing written and nothing added yet: no title, no words, no recipe, no photo, no video and no recording. */
export function isEmpty(draft: Draft): boolean {
  return (
    !draft.title.trim() &&
    !draft.text.trim() &&
    !draft.ingredients.trim() &&
    !draft.steps.trim() &&
    !draft.photos.length &&
    !draft.video &&
    !draft.voice
  );
}

/**
 * What has to be put right before a memory can be saved. A draft can be kept with any of these.
 * `before` is the memory as the family has it, when it is being changed.
 */
export function problemsOf(draft: Draft, today: string, before?: Memory): Problems {
  const problems: Problems = {};
  const thisYear = Number(today.slice(0, 4));
  if (!draft.title.trim()) problems.title = "Give the memory a title.";
  // A question can be answered in a voice, or in a few words.
  if (draft.keeping === "voice" && !draft.voice && !draft.text.trim()) {
    problems.content = "Record it, choose a recording, or write a few words.";
  } else if (draft.keeping === "recipe" && !linesOf(draft.ingredients).length && !linesOf(draft.steps).length) {
    problems.content = "Write what goes in it, or how it is made.";
  } else if (!draft.photos.length && !draft.video && !draft.voice && !draft.text.trim() && draft.keeping === "memory") {
    problems.content = "Add a photo, a video, a voice or a few words about it.";
  } else if (draft.keeping === "diary" && !draft.text.trim()) {
    problems.content = "Write the page of the diary.";
  }
  const what = {
    recipe: "the family first made it",
    diary: "it was written",
    memory: "it happened",
    voice: "it happened",
  }[draft.keeping];
  if (draft.dateKnown === "day") {
    if (!draft.day) problems.day = `Choose the day ${what}.`;
  } else {
    const year = Number(draft.year);
    if (!/^\d{4}$/.test(draft.year) || year < 1800 || year > thisYear) {
      problems.year = `Write the year ${what}, between 1800 and ${thisYear}.`;
    }
    if (draft.dateKnown === "month" && !draft.month) problems.month = `Choose the month ${what}.`;
    else if (draft.dateKnown === "month" && eventDateOf(draft) > today) problems.month = "This month hasn’t come yet.";
  }
  // A letter that has opened can still be corrected, as long as its day stays the same.
  const sameDay = before?.privacy === "on-date" && before.reveal?.opensOn === draft.opensOn;
  if (draft.privacy === "on-date" && !sameDay && (!draft.opensOn || draft.opensOn <= today)) {
    problems.opensOn = "Choose a day in the future for it to open.";
  }
  const sealed = draft.privacy === "on-date" || draft.privacy === "after-passing";
  if (sealed && draft.to === "chosen" && !draft.recipients.length) problems.recipients = "Choose who it is for.";
  const busy = [...draft.photos, ...(draft.video ? [draft.video] : [])];
  if (busy.some((item) => item.state === "failed")) {
    problems.uploads = "Something did not upload. Try it again, or take it away.";
  } else if (busy.some((item) => item.state === "uploading")) {
    problems.uploads = "Wait a moment for the uploads to finish.";
  }
  return problems;
}

export { minutes } from "@/lib/memory-kinds";

export const videoLimitWords = `One video, up to ${memoryLimits.videoMinutes} minutes.`;

/** The memory as it will be kept, from what the page holds. */
export function memoryOf(draft: Draft, id: string, today: string, before?: Memory): Memory {
  const photos: Photo[] = draft.photos.map((item) => ({
    src: item.src,
    alt: draft.title.trim() || "A photo of this memory",
    width: item.width ?? 1200,
    height: item.height ?? 900,
  }));
  const sealed = draft.privacy === "on-date" || draft.privacy === "after-passing";
  // Meant as a voice, and told in words only: it is a story.
  const keeping = draft.keeping === "voice" && !draft.voice && draft.text.trim() ? "memory" : draft.keeping;
  return {
    id,
    kind: sealed
      ? "letter"
      : keeping !== "memory"
        ? keeping
        : photos.length
          ? "photo"
          : draft.video
            ? "video"
            : draft.voice && !draft.text.trim()
              ? "voice"
              : "story",
    writtenAs: sealed && keeping !== "memory" ? keeping : undefined,
    title: draft.title.trim() || "A memory still being written",
    eventDate: eventDateOf(draft) || today,
    dateKnown: eventDateOf(draft) ? draft.dateKnown : "day",
    privacy: draft.privacy,
    reveal: sealed
      ? {
          opensOn: draft.privacy === "on-date" ? draft.opensOn : undefined,
          to: draft.to === "family" ? "family" : draft.recipients,
          tell: draft.privacy === "on-date" && draft.tell,
          readBy: before?.reveal?.opensOn === draft.opensOn ? before.reveal.readBy : undefined,
        }
      : undefined,
    place: draft.place.trim() || undefined,
    people: draft.people,
    text: draft.text.trim(),
    photo: photos[0],
    photos: photos.slice(1),
    video: draft.video ? { src: draft.video.src, name: draft.video.name, seconds: draft.video.seconds } : undefined,
    // A voice can be the memory itself, or be added to any other.
    voice: draft.voice ? { src: draft.voice.src, seconds: draft.voice.seconds } : undefined,
    recipe:
      draft.keeping === "recipe"
        ? {
            serves: draft.serves.trim() || undefined,
            ingredients: linesOf(draft.ingredients),
            steps: linesOf(draft.steps),
          }
        : undefined,
    addedBy: before?.addedBy ?? currentPersonId,
    addedOn: before?.addedOn ?? today,
  };
}

/** While there is no back end: waits like a save would, and gives the new memory an address. */
export async function saveMemory(draft: Draft, id?: string): Promise<string> {
  await aMoment();
  if (draft.title.toLowerCase().includes("fail")) throw new Error("The memory could not be saved.");
  return id ?? `new-${Date.now().toString(36)}`;
}

export async function deleteMemory(): Promise<void> {
  await aMoment();
}
