/*
 * The side bar can be made narrow, to icons only. The choice is kept in the browser and shown as
 * data-sidebar="folded" on <html>, set by SIDEBAR_SCRIPT before the first paint so the page never jumps;
 * the styles follow it through the "folded" variant in globals.css, so nothing waits for React.
 */

const KEY = "sidebar";

export const SIDEBAR_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="folded")document.documentElement.dataset.sidebar="folded"}catch(e){}`;

/** Makes the side bar narrow or wide again, and remembers it. */
export function toggleSidebar() {
  const root = document.documentElement;
  const folded = root.dataset.sidebar !== "folded";
  if (folded) root.dataset.sidebar = "folded";
  else delete root.dataset.sidebar;
  try {
    if (folded) localStorage.setItem(KEY, "folded");
    else localStorage.removeItem(KEY);
  } catch {}
}

/** A word that appears beside a control on hover or focus: for the button that makes the side bar wide again. */
export const tip =
  "pointer-events-none absolute top-1/2 left-full z-40 ml-3 -translate-y-1/2 rounded-md bg-forest-deep px-3 py-1.5 text-base font-medium whitespace-nowrap text-on-forest opacity-0 shadow-over transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100";

/** The words of a side bar link: written out when the bar is wide, a word beside the icon when it is narrow. */
export const sideTip =
  "folded:pointer-events-none folded:absolute folded:top-1/2 folded:left-full folded:z-40 folded:ml-4 folded:-translate-y-1/2 folded:rounded-md folded:bg-forest-deep folded:px-3 folded:py-1.5 folded:text-base folded:font-medium folded:whitespace-nowrap folded:text-on-forest folded:opacity-0 folded:shadow-over folded:transition-opacity folded:group-hover:opacity-100 folded:group-focus-visible:opacity-100";
