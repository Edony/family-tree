import type { LegalText } from "./legal";

/*
 * The Privacy policy, as supplied by the client. Put the approved text here and set `draft` to false;
 * the page needs no other change. Each section gets a table of contents entry and its own address:
 *
 *   sections: [
 *     { id: "who-we-are", title: "Who we are", body: ["A paragraph.", ["A list", "of lines"]] },
 *   ],
 */

export const privacy: LegalText = {
  title: "Privacy policy",
  updated: "2026-12-08",
  draft: true,
  sections: [],
};
