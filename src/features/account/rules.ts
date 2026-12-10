export const MIN_PASSWORD = 8;

export function emailError(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Your email, please";
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value)) return "It should look like name@example.com";
}

export function passwordError(password: string): string | undefined {
  if (!password) return "Your password, please";
}

export function newPasswordError(password: string): string | undefined {
  if (!password) return "Choose a password";
  if (password.length < MIN_PASSWORD) return `At least ${MIN_PASSWORD} characters, please`;
}

export function repeatError(password: string, repeat: string): string | undefined {
  if (!repeat) return "Type your new password again";
  if (repeat !== password) return "The two passwords don’t match";
}

export interface Strength {
  /** How many of the three bars are filled */
  level: 0 | 1 | 2 | 3;
  text: string;
}

const wellKnown = /^(password|qwerty|letmein|welcome|iloveyou|family|abc|0?123)/i;

/** A simple guide, not a guarantee: longer and more varied is better. */
export function passwordStrength(password: string): Strength {
  if (password.length < MIN_PASSWORD) {
    // The field's own placeholder already asks for 8: nothing more to say until there are enough.
    return { level: password ? 1 : 0, text: "" };
  }
  const different = new Set(password.toLowerCase()).size;
  if (different < 5 || (wellKnown.test(password) && password.length < 14)) {
    return { level: 1, text: "Easy to guess, add a word" };
  }
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter((kind) => kind.test(password)).length;
  if (password.length >= 14 || (password.length >= 10 && kinds >= 3)) return { level: 3, text: "Strong" };
  return { level: 2, text: "Good" };
}
