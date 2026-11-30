/**
 * Platform name and wordmark.
 *
 * "Family Tree" is a working name and there is no logo yet, so every concept
 * renders a plain text wordmark from this file. Rename the platform here and
 * it changes everywhere.
 */
export const brand = {
  name: "Family Tree",
  /** The wordmark split in two, so a concept can style each word differently. */
  wordmark: { first: "Family", second: "Tree" },
  tagline: "A private home for your family's memories",
  description:
    "Family Tree is a private place where your family keeps its photos, videos and stories, safe for the generations to come.",
} as const;
