"use client";

import { BackLink } from "@/features/app-shell/back-link";
import { LETTERS } from "./letters";

/** Back to all the letters, above a letter that was left for this member. */
export function BackToLetters() {
  return <BackLink href={LETTERS}>Letters for you</BackLink>;
}
