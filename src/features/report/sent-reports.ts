"use client";

import { useSyncExternalStore } from "react";
import type { ContentReport } from "@/data/mock-admin";

/*
 * While there is no back end, a report a member sends is kept in this browser, so the admin pages show it in
 * Requests beside the sample reports: in the same tab, in another tab, and after signing in again.
 */

const KEY = "sent-reports";
let sent: ContentReport[] | null = null;
const listeners = new Set<() => void>();

function read(): ContentReport[] {
  if (!sent) {
    try {
      sent = JSON.parse(localStorage.getItem(KEY) ?? "[]") as ContentReport[];
    } catch {
      sent = [];
    }
  }
  return sent;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // A report sent in another tab shows here at once.
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    sent = null;
    listener();
  };
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
  };
}

export function sendReport(report: Omit<ContentReport, "id" | "daysAgo">) {
  // Every report's address starts with "report-", so its page knows it is a report.
  sent = [{ ...report, id: `report-sent-${Date.now().toString(36)}`, daysAgo: 0 }, ...read()];
  try {
    localStorage.setItem(KEY, JSON.stringify(sent));
  } catch {}
  listeners.forEach((listener) => listener());
}

/** The reports sent in this browser, newest first. Unknown (undefined) on the server. */
export function useSentReports(): ContentReport[] | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
