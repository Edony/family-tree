"use client";

import { useSyncExternalStore } from "react";
import { comments as familyComments, hearts as familyHearts, type Comment } from "@/data/mock-activity";

/*
 * While there is no back end, the hearts given and the words written on a Memory page are kept in this
 * browser tab, on top of what the family has already said. Reloading the tab keeps them; closing it does not.
 */

interface Talk {
  hearts: Record<string, string[]>;
  comments: Comment[];
}

const KEY = "family-talk";
const fromFamily: Talk = { hearts: familyHearts, comments: familyComments };

let talk: Talk | null = null;
const listeners = new Set<() => void>();

function current(): Talk {
  if (!talk) {
    try {
      const kept = sessionStorage.getItem(KEY);
      talk = kept ? (JSON.parse(kept) as Talk) : fromFamily;
    } catch {
      talk = fromFamily;
    }
  }
  return talk;
}

function write(next: Talk) {
  talk = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Everything the family has said, as this tab knows it. On the server, only what came with the family. */
export function useTalk(): Talk {
  return useSyncExternalStore(subscribe, current, () => fromFamily);
}

/** One heart per member: given, or taken back. */
export function toggleHeart(memoryId: string, personId: string) {
  const now = current();
  const given = now.hearts[memoryId] ?? [];
  const next = given.includes(personId) ? given.filter((id) => id !== personId) : [...given, personId];
  write({ ...now, hearts: { ...now.hearts, [memoryId]: next } });
}

export function addComment(comment: Comment) {
  const now = current();
  write({ ...now, comments: [...now.comments, comment] });
}

/** Takes a comment away. Gives back a way to undo it, which puts it where it was. */
export function deleteComment(comment: Comment): () => void {
  const now = current();
  const at = now.comments.findIndex((each) => each.id === comment.id);
  write({ ...now, comments: now.comments.filter((each) => each.id !== comment.id) });
  return () => write({ ...current(), comments: current().comments.toSpliced(at, 0, comment) });
}
