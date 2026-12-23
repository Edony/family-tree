"use client";

import { Bell } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { actionPill, Pager, usePageInAddress } from "@/components/ui";
import { AppPage } from "@/features/app-shell/app-page";
import { NoticeRow } from "./notice-row";
import { markAllRead, periodOf, useNotifications, useNow, type Period } from "./notifications";

const periods: Period[] = ["Today", "This week", "Earlier"];

/**
 * Everything the family did that concerns the member, the newest first, by when.
 * The address ending in ?empty=1 shows it as a member with none sees it, while there is no back end.
 */
export function NotificationsPage() {
  const told = useNotifications();
  const empty = useSearchParams().get("empty") === "1";
  const { all, unread } = empty ? { all: [], unread: 0 } : told;
  const now = useNow();
  // Ten at a time, the ones waiting for an answer first.
  const { shown, pager } = usePageInAddress(
    all.toSorted((a, b) => Number(b.open ?? false) - Number(a.open ?? false)),
    10,
  );
  const waiting = shown.filter((notice) => notice.open);
  const rest = shown.filter((notice) => !notice.open);

  return (
    <AppPage>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">Notifications</h1>
        {unread > 0 && (
          <button type="button" onClick={markAllRead} className={actionPill}>
            Mark all as read
          </button>
        )}
      </div>

      {all.length === 0 ? (
        <div className="mt-8 grid justify-items-center gap-3 rounded-2xl border-2 border-dashed border-line px-6 py-10 text-center">
          <Bell aria-hidden="true" className="size-7 text-gold" strokeWidth={1.5} />
          <p className="max-w-[26em] text-pretty text-ink-soft">
            Nothing new. When the family adds a memory or answers yours, you’ll find it here.
          </p>
        </div>
      ) : (
        now !== null && (
          <div className="mt-8 grid gap-7">
            {waiting.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} now={now} />
            ))}
            {periods.map((period) => {
              const those = rest.filter((notice) => periodOf(notice.ago, now) === period);
              if (!those.length) return null;
              return (
                <section key={period} aria-labelledby={`period-${period.replace(" ", "-")}`}>
                  <h2 id={`period-${period.replace(" ", "-")}`} className="font-display text-lg text-walnut">
                    {period}
                  </h2>
                  <ul className="mt-2 grid gap-0.5 rounded-xl bg-paper p-1 ring-1 ring-line">
                    {those.map((notice) => (
                      <li key={notice.id}>
                        <NoticeRow notice={notice} now={now} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            <Pager {...pager} bare />
          </div>
        )
      )}
    </AppPage>
  );
}
