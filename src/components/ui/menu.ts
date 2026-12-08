/*
 * One look for everything that opens a list: the filters on the Timeline and in the Memory vault, the dropdowns
 * and the calendar in forms, the member's menu and the options of a memory. The same button, the same panel,
 * the same rows, on every page.
 */

/** A rounded button that opens a list, such as "With everyone" or "All kinds". */
export const menuButton =
  "flex min-h-tap cursor-pointer items-center gap-2.5 rounded-full border-2 bg-paper py-1 pr-3.5 pl-1.5 whitespace-nowrap text-ink transition-colors";

/**
 * Chosen or not, for everything that can be picked: a filter in use, a chip, a card with a choice in it.
 * Not chosen: the strong line every usable thing has. Chosen: a green border on a light green ground.
 */
export function pickState(chosen: boolean): string {
  return chosen ? "border-forest bg-sage-light text-forest" : "border-line-strong hover:border-forest";
}

/** The small round sign at the start of that button. */
export const menuSign = "grid size-7 shrink-0 place-items-center rounded-full bg-sage-light text-forest [&_svg]:size-4";

/** The arrow at the end of that button, and of every dropdown field. */
export const menuArrow = "size-5 shrink-0 text-walnut transition-transform";

/** The panel the list opens in. Place it with top-full, and left-0 or right-0. */
export const menuPanel =
  "absolute z-40 mt-2 max-h-[min(30rem,70dvh)] overflow-y-auto rounded-lg bg-paper p-2 text-ink shadow-over ring-1 ring-line";

/** One row in that panel. The chosen one, or the page it leads to, is marked with aria-current or aria-selected. */
export const menuRow =
  "flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-base text-ink hover:bg-linen " +
  "aria-[current]:font-semibold aria-[current]:text-forest aria-selected:font-semibold aria-selected:text-forest";

/** A small action beside what it acts on: "Edit", "Resend". Smaller than a Button, the same height to tap. */
export const actionPill =
  "inline-flex min-h-tap cursor-pointer items-center gap-1.5 rounded-full border-2 border-line-strong bg-paper px-3.5 font-medium text-forest transition-colors hover:border-forest [&_svg]:size-5 [&_svg]:shrink-0";

/** The same, smaller, in a dense list such as the invitations waiting for an answer. */
export const smallPill =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full border-2 border-line-strong bg-paper px-3.5 text-[0.9375rem] font-medium text-forest transition-colors hover:border-forest";
