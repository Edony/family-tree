/**
 * Stands in for the back end. Nothing is sent, stored or emailed: each call only waits a moment.
 * Replace the bodies when the real service exists; the pages do not need to change.
 *
 * The demo accounts in src/config/demo-account.ts log in with their own password only. The admin one is told apart,
 * so it can be taken to the admin area, and the member one signs in as Hannah instead of Clara.
 *
 * To show how mistakes look: an email starting with "error@" always fails as if the service were away,
 * and logging in with an email starting with "wrong@" fails as if the password did not match.
 * A reset link opens the form with any token, such as /reset-password?token=demo. With no token, or the token
 * "expired", the link has run out; with the token "error", saving fails as if the service were away.
 */
import { adminAccount, demoAccount, memberAccount } from "@/config/demo-account";
import type { Who } from "@/data/signed-in";
import { aMoment } from "@/lib/a-moment";

export interface NewAccount {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

async function pretend(email: string): Promise<void> {
  await aMoment();
  if (email.toLowerCase().startsWith("error@")) throw new Error("The service did not answer.");
}

export async function createAccount(account: NewAccount): Promise<void> {
  await pretend(account.email);
}

/** The email and password do not belong together. Said kindly to the person, never which one was wrong. */
export class WrongDetails extends Error {}

export async function logIn({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<{ admin: boolean; who: Who }> {
  await pretend(email);
  const typed = email.toLowerCase();
  const demo = typed === demoAccount.email;
  const admin = typed === adminAccount.email;
  const member = typed === memberAccount.email;
  if (
    typed.startsWith("wrong@") ||
    (demo && password !== demoAccount.password) ||
    (admin && password !== adminAccount.password) ||
    (member && password !== memberAccount.password)
  ) {
    throw new WrongDetails("The email and password do not match.");
  }
  // Any other email is let in as Clara, so the app can be tried with any address.
  return { admin, who: member ? "hannah" : "clara" };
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
  await aMoment();
  if (token === "error") throw new Error("The service did not answer.");
  if (!resetLinkWorks(token)) throw new LinkExpired("The link has run out.");
}
