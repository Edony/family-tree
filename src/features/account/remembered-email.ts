/**
 * Carries the email typed on Log in over to Forgot password, so it need not be typed twice.
 * Kept for this browser tab only, and never put in the address.
 */
const KEY = "family-tree:email";

export function rememberEmail(email: string): void {
  try {
    sessionStorage.setItem(KEY, email);
  } catch {
    // Storage can be switched off. The person types it again, nothing more.
  }
}

export function rememberedEmail(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
