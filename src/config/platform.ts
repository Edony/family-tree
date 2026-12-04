/**
 * The platform's name and logo. This is the only file to change when the final
 * name or logo arrives: every page reads from here.
 *
 * To use a supplied logo, put the file in /public/brand and fill in `logo`, e.g.
 *   logo: { onLight: "/brand/logo.svg", onDark: "/brand/logo-light.svg", width: 190, height: 40 }
 * Until then the wordmark is the name set in type beside the tree-ring mark.
 */
interface Logo {
  onLight: string;
  onDark: string;
  width: number;
  height: number;
}

interface Platform {
  name: string;
  description: string;
  /** Show the tree-ring mark beside the typed name. Ignored once `logo` is set. */
  showMark: boolean;
  logo: Logo | null;
}

export const platform: Platform = {
  name: "Family Tree",
  description: "A private home for a family's photographs, stories and letters.",
  showMark: true,
  logo: null,
};
