"use client";

import { useSyncExternalStore } from "react";
import { currentPersonId, getPerson } from "@/data/mock-family";
import { invitations, type Invitation } from "@/data/mock-members";
import type { Relationship } from "@/data/types";
import { session } from "@/features/app-shell/places";
import { forgetOnTree } from "./tree-store";

/*
 * While there is no back end, what is changed on the Family members page is kept in this browser tab:
 * the profiles added, the people removed, the invitations sent, sent again or cancelled, and the family's name and cover.
 */

const KEY = "members";

/** A relative added on the page, who has no account of their own. */
export interface AddedProfile {
  id: string;
  firstName: string;
  lastName: string;
  /** A small copy of the photo, kept in the tab */
  photo?: string;
  birthDate?: string;
  /** Only for someone who has passed away. "" when the date is not known. */
  deathDate?: string;
  /** Who they are to you, when they are your own parent, partner, child, brother or sister */
  relationship?: Relationship;
  /** Otherwise who they are to someone else: "Samuel’s child" */
  ties?: string;
  /** Their row on the tree, counted like everyone's */
  generation?: number;
}

/** What the family changed on someone's profile. */
export interface ProfileEdit {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  photo?: string;
  birthPlace?: string;
  story?: string;
  hobbies?: string[];
}

interface Members {
  added: AddedProfile[];
  /** Changes to profiles, by person */
  edits: Record<string, ProfileEdit>;
  /** null until the first change: the sample invitations */
  invites: Invitation[] | null;
  /** Ids of people taken off the family by the Founder */
  removed: string[];
  familyName: string | null;
  cover: string | null;
}

const empty: Members = { added: [], edits: {}, invites: null, removed: [], familyName: null, cover: null };
let state: Members | null = null;
const listeners = new Set<() => void>();

function read(): Members {
  if (!state) {
    try {
      state = { ...empty, ...(JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Partial<Members>) };
    } catch {
      state = empty;
    }
  }
  return state;
}

function write(change: Partial<Members>) {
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

const invitesNow = () => read().invites ?? invitations;

export function addProfile(profile: AddedProfile) {
  write({ added: [...read().added, profile] });
}

export function editProfile(id: string, edit: ProfileEdit) {
  const { edits } = read();
  write({ edits: { ...edits, [id]: { ...edits[id], ...edit } } });
}

export function removePerson(id: string) {
  const { added, removed } = read();
  if (added.some((person) => person.id === id)) {
    write({ added: added.filter((person) => person.id !== id) });
    forgetOnTree(id);
  } else if (!removed.includes(id)) write({ removed: [...removed, id] });
}

export function sendInvite(invite: Invitation) {
  write({ invites: [invite, ...invitesNow()] });
}

export function resendInvite(id: string, today: string) {
  write({ invites: invitesNow().map((invite) => (invite.id === id ? { ...invite, sentOn: today } : invite)) });
}

/** Takes the invitation back, and gives a way to undo it. */
export function cancelInvite(id: string): () => void {
  const before = invitesNow();
  write({ invites: before.filter((invite) => invite.id !== id) });
  return () => write({ invites: before });
}

export function setFamilyLook(familyName: string, cover: string) {
  write({ familyName, cover });
}

/** What was changed on the page in this tab. Nothing on the server. */
export function useMembersStore(): Members {
  return useSyncExternalStore(subscribe, read, () => empty);
}

/** The invitations waiting for an answer, the one sent last on top. */
export function useInvitations(): Invitation[] {
  return (useMembersStore().invites ?? invitations).toSorted((a, b) => b.sentOn.localeCompare(a.sentOn));
}

/** The signed-in member's name and photo, as they last set them on their profile. */
export function useMe(): { firstName: string; name: string; photo?: string } {
  const { firstName, lastName, photo } = {
    ...getPerson(currentPersonId)!,
    ...useMembersStore().edits[currentPersonId],
  };
  return { firstName, name: `${firstName} ${lastName}`, photo };
}

/** The family's name and cover, as the Founder last set them. */
export function useFamilyLook(): { name: string; cover: string } {
  const { familyName, cover } = useMembersStore();
  return { name: familyName ?? session.family, cover: cover ?? session.cover };
}
