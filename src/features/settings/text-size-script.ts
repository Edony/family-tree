/*
 * Bigger words for anyone who needs them, chosen in Account settings. The choice is kept on this device and shown
 * as data-text on <html>, set by TEXT_SIZE_SCRIPT before the first paint; globals.css then makes every rem larger.
 */

export const TEXT_SIZE_KEY = "text-size";

export const TEXT_SIZE_SCRIPT = `try{var t=localStorage.getItem("${TEXT_SIZE_KEY}");if(t)document.documentElement.dataset.text=t}catch(e){}`;
