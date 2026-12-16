"use client";

import { useSyncExternalStore } from "react";
import { adminAccount } from "@/config/demo-account";
import { useSentReports } from "@/features/report/sent-reports";
import {
  adminFamilies,
  adminTeam,
  adminUsers,
  contentReports,
  pastActivity,
  revealRequests,
  startingRules,
  type Activity,
  type ActivityKind,
  type AdminFamily,
  type AdminUser,
  type ContentReport,
  type PlatformRules,
  type RevealRequest,
  type TeamMember,
} from "@/data/mock-admin";

/*
 * What the admin team changed, kept in this browser tab while there is no back end: the people and the families as
 * they are now, what was decided about each request, the platform's rules, the team, the admin's own profile, and a
 * line in the activity log for every one of those. The sample data stays as it is; this is laid over it.
 */

const KEY = "admin";

export type Outcome = { outcome: "confirmed" } | { outcome: "rejected"; reason: string };
type PersonEdit = Partial<Pick<AdminUser, "firstName" | "lastName" | "email">>;

export interface Me {
  firstName: string;
  lastName: string;
  email: string;
  photo?: string;
}

interface Decisions {
  /** User id → the reason given, or "" */
  suspended: Record<string, string>;
  deleted: string[];
  /** Changes to a person's name or email */
  people: Record<string, PersonEdit>;
  /** Taken out of their family, with their account kept */
  outOfFamily: string[];
  /** Family id → the person who now looks after it */
  founders: Record<string, string>;
  /** Family id → a new name or cover */
  looks: Record<string, { name?: string; cover?: string }>;
  /** Family id → why it is locked */
  locked: Record<string, string>;
  deletedFamilies: string[];
  reveals: Record<string, Outcome>;
  reports: Record<string, "removed" | "kept">;
  rules: PlatformRules;
  team: TeamMember[];
  /** The admin who is logged in */
  me: Me;
  /** What was done in this tab, newest first */
  log: Activity[];
  /** Clara answered "I'm still here" in the family app, in this tab */
  claraHere: boolean;
}

const start: Decisions = {
  suspended: {},
  deleted: [],
  people: {},
  outOfFamily: [],
  founders: {},
  looks: {},
  locked: {},
  deletedFamilies: [],
  reveals: {},
  reports: {},
  rules: startingRules,
  team: adminTeam,
  me: { firstName: "Maya", lastName: "Ellison", email: adminAccount.email },
  log: [],
  claraHere: false,
};
let state: Decisions | null = null;
const listeners = new Set<() => void>();

/** Clara can answer "I'm still here" in the family app, in the same tab: the request about her then closes. */
function claraStillHere(): boolean {
  try {
    return Boolean((JSON.parse(sessionStorage.getItem("notifications") ?? "{}") as { stillHere?: boolean }).stillHere);
  } catch {
    return false;
  }
}

function read(): Decisions {
  if (!state) {
    try {
      state = {
        ...start,
        ...(JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Partial<Decisions>),
        claraHere: claraStillHere(),
      };
    } catch {
      state = start;
    }
  }
  return state;
}

let count = 0;

/** Saves a change, and writes what was done in the activity log. */
function write(change: Partial<Decisions>, done?: { kind: ActivityKind; text: string; href?: string; about?: string }) {
  const now = read();
  const entry: Activity[] = done
    ? [{ id: `a${Date.now()}-${count++}`, by: nameOf(now.me), at: Date.now(), ...done }]
    : [];
  state = { ...now, ...change, log: [...entry, ...now.log] };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDecisions(): Decisions {
  return useSyncExternalStore(subscribe, read, () => start);
}

/** While there is no back end: waits like a real answer would. */

/* ------------------------------------------------------------------ People and families, as they are now */

export type UserStatus = "active" | "suspended" | "remembered";
export interface User extends AdminUser {
  status: UserStatus;
}
export interface Family extends AdminFamily {
  /** Gigabytes it may keep: the same for every family, set in Settings */
  limit: number;
  /** Why it is locked, when it is */
  lockedFor?: string;
}

/** The logged-in admin's place in the team */
export const ME = adminTeam[0].id;

const USERS_HREF = "/admin/users";
const FAMILIES_HREF = "/admin/families";

export const nameOf = (user?: Pick<AdminUser, "firstName" | "lastName">) =>
  user ? `${user.firstName} ${user.lastName}` : "Someone";

function build(d: Decisions) {
  const gone = new Set(d.deletedFamilies);
  const everyone: User[] = adminUsers.map((user) => ({
    ...user,
    ...d.people[user.id],
    family: d.outOfFamily.includes(user.id) || gone.has(user.family) ? "" : user.family,
    status:
      user.remembered || d.reveals[`reveal-${user.id}`]?.outcome === "confirmed"
        ? "remembered"
        : user.id in d.suspended
          ? "suspended"
          : "active",
  }));
  const families: Family[] = adminFamilies
    .filter((family) => !gone.has(family.id))
    .map((family) => ({
      ...family,
      ...d.looks[family.id],
      founder: d.founders[family.id] ?? family.founder,
      limit: d.rules.familyStorage,
      lockedFor: d.locked[family.id],
    }));
  return {
    /** Everyone with an account who has not been deleted */
    users: everyone.filter((user) => !d.deleted.includes(user.id)),
    families,
    /** Anyone, even a deleted account, so what they wrote still has a name */
    userOf: (id: string) => everyone.find((user) => user.id === id),
    familyOf: (id: string) => families.find((family) => family.id === id),
    rules: d.rules,
    me: d.me,
    /** The team, with the logged-in admin as their profile says now */
    team: d.team.map((member) =>
      member.id === ME ? { ...member, name: nameOf(d.me), email: d.me.email, photo: d.me.photo } : member,
    ),
  };
}

const built = new WeakMap<Decisions, ReturnType<typeof build>>();

/** The people, the families and the rules, with every change the team made. */
export function useAdmin() {
  const d = useDecisions();
  let world = built.get(d);
  if (!world) {
    world = build(d);
    built.set(d, world);
  }
  return world;
}

export const useUsers = () => useAdmin().users;
export const useRules = () => useDecisions().rules;

/* ------------------------------------------------------------------ What can be done with a person */

export function suspend(user: User, reason: string) {
  write(
    { suspended: { ...read().suspended, [user.id]: reason } },
    {
      kind: "user",
      about: user.id,
      text: `Suspended ${nameOf(user)}${reason ? `: ${reason}` : ""}`,
      href: `${USERS_HREF}/${user.id}`,
    },
  );
}

export function liftSuspension(user: User) {
  const rest = { ...read().suspended };
  delete rest[user.id];
  write(
    { suspended: rest },
    { kind: "user", about: user.id, text: `Lifted ${nameOf(user)}’s suspension`, href: `${USERS_HREF}/${user.id}` },
  );
}

export function deleteUser(user: User) {
  write(
    { deleted: [...read().deleted, user.id] },
    { kind: "user", about: user.id, text: `Deleted ${nameOf(user)}’s account` },
  );
}

export function editUser(user: User, change: Required<PersonEdit>) {
  const what = [
    (change.firstName !== user.firstName || change.lastName !== user.lastName) && "name",
    change.email !== user.email && "email",
  ].filter(Boolean);
  write(
    { people: { ...read().people, [user.id]: change } },
    {
      kind: "user",
      about: user.id,
      text: `Changed ${nameOf(user)}’s ${what.join(" and ")}${what.includes("name") ? ` to ${nameOf(change)}` : ""}`,
      href: `${USERS_HREF}/${user.id}`,
    },
  );
}

export function sendReset(user: User) {
  write(
    {},
    {
      kind: "user",
      about: user.id,
      text: `Sent ${nameOf(user)} a link to choose a new password`,
      href: `${USERS_HREF}/${user.id}`,
    },
  );
}

export function makeFounder(user: User, family: Family) {
  write(
    { founders: { ...read().founders, [family.id]: user.id } },
    {
      kind: "family",
      about: user.id,
      text: `Made ${nameOf(user)} the Founder of ${family.name}`,
      href: `${FAMILIES_HREF}/${family.id}`,
    },
  );
}

export function removeFromFamily(user: User, family: Family) {
  write(
    { outOfFamily: [...read().outOfFamily, user.id] },
    {
      kind: "family",
      about: user.id,
      text: `Took ${nameOf(user)} out of ${family.name}`,
      href: `${FAMILIES_HREF}/${family.id}`,
    },
  );
}

/* ------------------------------------------------------------------ What can be done with a family */

export function editFamily(family: Family, look: { name: string; cover: string }) {
  const what = [
    look.name !== family.name && `renamed it ${look.name}`,
    look.cover !== family.cover && "changed its cover",
  ];
  write(
    { looks: { ...read().looks, [family.id]: look } },
    {
      kind: "family",
      text: `${family.name}: ${what.filter(Boolean).join(" and ")}`,
      href: `${FAMILIES_HREF}/${family.id}`,
    },
  );
}

export function lockFamily(family: Family, reason: string) {
  write(
    { locked: { ...read().locked, [family.id]: reason } },
    { kind: "family", text: `Locked ${family.name}: ${reason}`, href: `${FAMILIES_HREF}/${family.id}` },
  );
}

export function unlockFamily(family: Family) {
  const rest = { ...read().locked };
  delete rest[family.id];
  write({ locked: rest }, { kind: "family", text: `Unlocked ${family.name}`, href: `${FAMILIES_HREF}/${family.id}` });
}

export function deleteFamily(family: Family) {
  write(
    { deletedFamilies: [...read().deletedFamilies, family.id] },
    { kind: "family", text: `Deleted the family space of ${family.name}` },
  );
}

/* ------------------------------------------------------------------ Requests */

export function decideReveal(request: RevealRequest, member: string, outcome: Outcome) {
  write(
    { reveals: { ...read().reveals, [request.id]: outcome } },
    {
      kind: "request",
      about: request.member,
      text:
        outcome.outcome === "confirmed"
          ? `Confirmed the passing of ${member}, and released the memories`
          : `Rejected the Reveal After Passing request about ${member}: ${outcome.reason}`,
      href: `/admin/requests/${request.id}`,
    },
  );
}

export function decideReport(report: ContentReport, outcome: "removed" | "kept", author: string) {
  const what = report.kind === "comment" ? "comment" : "memory";
  write(
    { reports: { ...read().reports, [report.id]: outcome } },
    {
      kind: "request",
      about: report.author,
      text: outcome === "removed" ? `Removed a ${what} by ${author}` : `Kept a reported ${what} by ${author}`,
      href: `/admin/requests/${report.id}`,
    },
  );
}

/* ------------------------------------------------------------------ Settings and the team */

export function setRules(rules: PlatformRules, changed: string[]) {
  write({ rules }, { kind: "settings", text: `Changed ${changed.join(", ")}`, href: "/admin/settings" });
}

export function inviteAdmin(name: string, email: string) {
  write(
    { team: [...read().team, { id: `t${Date.now()}`, name, email, invited: true }] },
    { kind: "team", text: `Invited ${name} to the team`, href: "/admin/settings#team" },
  );
}

export function removeAdmin(member: TeamMember) {
  write(
    { team: read().team.filter((one) => one.id !== member.id) },
    { kind: "team", text: `Took ${member.name} off the team`, href: "/admin/settings#team" },
  );
}

/* ------------------------------------------------------------------ The admin's own profile */

let password: string = adminAccount.password;
export const isAdminPassword = (typed: string) => typed === password;
export function setAdminPassword(next: string) {
  password = next;
}

export function editMe(change: Partial<Me>) {
  write({ me: { ...read().me, ...change } });
}

/** Everything the team did, newest first: this tab's, then the sample. */
export function useActivity(): Activity[] {
  return [...useDecisions().log, ...pastActivity];
}

/* ------------------------------------------------------------------ Reveal After Passing */

export type RevealStatus = "waiting" | "ready" | "still-here" | "confirmed" | "rejected";

export function revealStatus(request: RevealRequest, decisions: Decisions): RevealStatus {
  const decided = decisions.reveals[request.id];
  if (decided) return decided.outcome;
  if (request.stillHere || (request.member === "clara" && decisions.claraHere)) return "still-here";
  return request.daysAgo >= decisions.rules.waitingDays ? "ready" : "waiting";
}

/** Every request, the ones to act on first. */
export function useReveals() {
  const decisions = useDecisions();
  const order: RevealStatus[] = ["ready", "waiting", "confirmed", "rejected", "still-here"];
  return revealRequests
    .map((request) => ({ ...request, status: revealStatus(request, decisions) }))
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || a.daysAgo - b.daysAgo);
}

/** Every reported comment or memory: those sent from the family app in this browser first, then the sample ones. */
export function useReports(): ContentReport[] {
  return [...(useSentReports() ?? []), ...contentReports];
}

/** How much waits for the admin: requests to confirm or still waiting, and open reports. */
export function useWaiting() {
  const decisions = useDecisions();
  const reveals = useReveals();
  const reports = useReports();
  return {
    ready: reveals.filter((request) => request.status === "ready").length,
    waiting: reveals.filter((request) => request.status === "waiting").length,
    reports: reports.filter((report) => !decisions.reports[report.id]).length,
  };
}

/* ------------------------------------------------------------------ Dates */

/** Today, on this device. Null while the page is drawn on the server, so a date is never wrong. */
const today = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};
export function useToday(): number | null {
  return useSyncExternalStore(
    () => () => {},
    today,
    () => null,
  );
}

const DAY = 24 * 3600 * 1000;
const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "8 Dec 2026", so many days from today. */
export const dayFrom = (today: number, days: number) => short.format(new Date(today + days * DAY));

/** "Today", "Yesterday", "3 days ago" */
export function daysAgoWords(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}
