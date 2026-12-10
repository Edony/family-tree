"use client";

import { useState, useSyncExternalStore } from "react";
import { useToast } from "@/components/ui";
import { demoAccount, memberAccount } from "@/config/demo-account";
import { currentPersonId } from "@/data/mock-family";
import { trustedContacts } from "@/data/mock-activity";
import { aMoment } from "@/lib/a-moment";

/*
 * While there is no back end, what a member changes in Account settings is kept in this browser tab:
 * their email, which emails they want, their trusted contacts, and when they asked for a copy of everything. A changed
 * password is kept only in memory.
 */

const KEY = "settings";

export type Notice = "memories" | "talk" | "invitations" | "reveals";

interface Settings {
  email: string;
  notices: Record<Notice, boolean>;
  trusted: string[];
  /** When they asked for a copy of everything, in milliseconds */
  download?: number;
}

/** The demo account of whoever is signed in. */
const account = currentPersonId === "hannah" ? memberAccount : demoAccount;

const start: Settings = {
  email: account.email,
  notices: { memories: true, talk: true, invitations: true, reveals: true },
  trusted: trustedContacts,
};
let state: Settings | null = null;
let password: string = account.password;
const listeners = new Set<() => void>();

function read(): Settings {
  if (!state) {
    try {
      state = { ...start, ...(JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Partial<Settings>) };
    } catch {
      state = start;
    }
  }
  return state;
}

function write(change: Partial<Settings>) {
  state = { ...read(), ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, read, () => start);
}

export const setEmail = (email: string) => write({ email });
export const setNotices = (notices: Settings["notices"]) => write({ notices });
export const setTrusted = (trusted: string[]) => write({ trusted });
export const askForDownload = () => write({ download: Date.now() });

export const isPassword = (typed: string) => typed === password;
export function setPassword(next: string) {
  password = next;
}

/** While there is no back end: waits like a save would, and fails like one when the device is offline. */
async function send() {
  await aMoment();
  if (!navigator.onLine) throw new Error("offline");
}

/**
 * Saves one part of the settings: a spinner while it is sent, a message when it is saved,
 * and a calm one with the way forward when it could not be. When apply returns false, the answer was no,
 * such as a password that isn't right: the form says why, beside the field.
 */
export function useSave() {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function save(apply: () => unknown, saved: string): Promise<boolean> {
    setBusy(true);
    try {
      await send();
      if ((await apply()) === false) return false;
      toast({ tone: "success", message: saved });
      return true;
    } catch {
      toast({ tone: "error", message: "We couldn’t save. Check your internet and try again." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, save };
}
