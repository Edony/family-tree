/**
 * Who is signed in while there is no back end: Clara, the family's founder, or Hannah, a member Clara invited.
 * It is kept in a cookie, so the server can tell as well as the browser. Anyone else counts as Clara.
 */
export const WHO_COOKIE = "ft-who";

const people = ["clara", "hannah"] as const;
export type Who = (typeof people)[number];

export function whoFrom(value: string | undefined | null): Who {
  return people.find((id) => id === value) ?? "clara";
}

/** In the browser, from the cookie; on the server, Clara (pages that need to know read the cookie themselves). */
export function readWho(): Who {
  if (typeof document === "undefined") return "clara";
  return whoFrom(document.cookie.match(new RegExp(`(?:^|; )${WHO_COOKIE}=([^;]*)`))?.[1]);
}

/**
 * Logging in or out starts afresh: what was changed in this tab belonged to the one before,
 * and the whole page is loaded again for the new person.
 */
export function signIn(who: Who, then: string) {
  document.cookie = `${WHO_COOKIE}=${who}; path=/; max-age=31536000; samesite=lax`;
  sessionStorage.clear();
  window.location.assign(then);
}

export function signOut(then = "/") {
  document.cookie = `${WHO_COOKIE}=; path=/; max-age=0; samesite=lax`;
  sessionStorage.clear();
  window.location.assign(then);
}
