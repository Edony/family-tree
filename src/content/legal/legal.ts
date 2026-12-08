/**
 * The shape of the Privacy policy and the Terms. The text itself is in privacy.ts and terms.ts:
 * to put in the final wording, change only those two files. The pages read everything from them.
 */

/** A paragraph, or a list when it is an array of lines. */
export type Block = string | string[];

export interface LegalSection {
  /** The section's own address: /privacy#children */
  id: string;
  title: string;
  body: Block[];
}

export interface LegalText {
  title: string;
  /** "YYYY-MM-DD" */
  updated: string;
  /** Shows the notice that the text is not final. Set to false when the approved text is in. */
  draft: boolean;
  /** One or two sentences under the title */
  intro?: string;
  /** "In short": a few plain lines before the full text */
  summary?: { title: string; text: string }[];
  sections: LegalSection[];
}
