/**
 * Stands in for the back end. Nothing is sent, stored or emailed: each call only waits a moment.
 * Replace the bodies when the real service exists; the pages do not need to change.
 *
 * The demo account in src/config/demo-account.ts logs in with its own password only.
 *
 * To show how mistakes look: an email starting with "error@" always fails as if the service were away,
 * and logging in with an email starting with "wrong@" fails as if the password did not match.
 * A reset link opens the form with any token, such as /reset-password?token=demo. With no token, or the token
 * "expired", the link has run out; with the token "error", saving fails as if the service were away.
 */
import { demoAccount } from "@/config/demo-account";

export interface NewAccount {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const WAIT_MS = 1200;

async function pretend(email: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
  if (email.toLowerCase().startsWith("error@")) throw new Error("The service did not answer.");
}

export async function createAccount(account: NewAccount): Promise<void> {
  await pretend(account.email);
}

/** The email and password do not belong together. Said kindly to the person, never which one was wrong. */
export class WrongDetails extends Error {}

export async function logIn({ email, password }: { email: string; password: string }): Promise<void> {
  await pretend(email);
  const demo = email.toLowerCase() === demoAccount.email;
  if (email.toLowerCase().startsWith("wrong@") || (demo && password !== demoAccount.password)) {
    throw new WrongDetails("The email and password do not match.");
  }
}

export async function resendVerification(email: string): Promise<void> {
  await pretend(email);
}

/** Answers the same whether or not the email has an account, so nobody can find out who is here. */
export async function sendResetLink(email: string): Promise<void> {
  await pretend(email);
}

/** The reset link has run out, was used already, or was never ours. */
export class LinkExpired extends Error {}

/** A first look at the link, before the person types anything. The service checks it again on saving. */
export function resetLinkWorks(token: string | null): token is string {
  return Boolean(token) && token !== "expired";
}

export async function saveNewPassword({ token }: { token: string; password: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
  if (token === "error") throw new Error("The service did not answer.");
  if (!resetLinkWorks(token)) throw new LinkExpired("The link has run out.");
}
