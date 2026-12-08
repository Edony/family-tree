"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { NOTIFICATIONS } from "@/features/app-shell/places";
import { sideTip } from "@/features/app-shell/sidebar-fold";
import { NoticeRow } from "./notice-row";
import { markAllRead, useNotifications, useNow } from "./notifications";

/** How many the bell's list shows; the Notifications page has the rest. */
const LATEST = 5;

/** The gold number on the bell. Nothing when all is read. */
function Count({ unread, className }: { unread: number; className?: string }) {
  if (!unread) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid min-w-6 place-items-center rounded-full bg-gold px-1.5 text-sm leading-6 font-semibold text-forest-deep lining-nums",
        className,
      )}
    >
      {unread}
    </span>
  );
}

/**
 * The bell, in the side bar on a computer and at the top on a phone. It opens the latest notifications beside the
 * side bar, or under the top bar, with a way to the full page.
 */
export function NotificationBell({
  inSidebar = false,
  className,
  here,
}: {
  inSidebar?: boolean;
  className: string;
  here: boolean;
}) {
  const id = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { all, unread } = useNotifications();
  const now = useNow();
  const latest = [...all.filter((notice) => notice.open), ...all.filter((notice) => !notice.open)].slice(0, LATEST);
  const words = `Notifications${unread ? `, ${unread} unread` : ""}`;

  useEffect(() => {
    const node = panel.current;
    if (!node) return;
    // Placed each time it opens: beside the side bar, growing upwards, or under the top bar.
    function place() {
      const field = opener.current?.getBoundingClientRect();
      if (!node || !field) return;
      const style = node.style;
      style.inset = "auto";
      if (inSidebar) {
        const bar = opener.current?.closest("aside")?.getBoundingClientRect() ?? field;
        style.left = `${bar.right + 12}px`;
        style.bottom = `${Math.max(12, innerHeight - field.bottom)}px`;
        style.maxHeight = `${field.bottom - 24}px`;
        return;
      }
      const top = field.bottom + 8;
      style.top = `${top}px`;
      style.maxHeight = `${innerHeight - top - 96}px`;
      if (innerWidth < 640) {
        style.left = "0.75rem";
        style.right = "0.75rem";
      } else {
        style.right = `${Math.max(12, innerWidth - field.right)}px`;
      }
    }
    function onBefore(event: Event) {
      if ((event as ToggleEvent).newState === "open") place();
    }
    function onToggle(event: Event) {
      setOpen((event as ToggleEvent).newState === "open");
    }
    function onResize() {
      if (node?.matches(":popover-open")) node.hidePopover();
    }
    node.addEventListener("beforetoggle", onBefore);
    node.addEventListener("toggle", onToggle);
    addEventListener("resize", onResize);
    return () => {
      node.removeEventListener("beforetoggle", onBefore);
      node.removeEventListener("toggle", onToggle);
      removeEventListener("resize", onResize);
    };
  }, [inSidebar]);

  const close = () => panel.current?.hidePopover();

  return (
    <>
      <button
        ref={opener}
        type="button"
        popoverTarget={`${id}-list`}
        aria-expanded={open}
        aria-current={here ? "page" : undefined}
        aria-label={inSidebar ? undefined : words}
        className={cn(
          className,
          "cursor-pointer",
          open && (inSidebar ? "bg-on-forest/12 text-on-forest" : "bg-sage-light"),
        )}
      >
        {inSidebar ? (
          <>
            <Bell aria-hidden="true" strokeWidth={1.75} />
            <span className={sideTip}>
              Notifications<span className="sr-only">{unread ? `, ${unread} unread` : ""}</span>
            </span>
            <Count unread={unread} className="ml-auto folded:absolute folded:top-0.5 folded:right-0.5 folded:ml-0" />
          </>
        ) : (
          <>
            <Bell aria-hidden="true" className="size-6.5" strokeWidth={1.75} />
            <Count unread={unread} className="absolute -top-0.5 -right-0.5 ring-2 ring-ivory" />
          </>
        )}
      </button>

      <div
        ref={panel}
        id={`${id}-list`}
        popover="auto"
        aria-label="Notifications"
        className="fixed m-0 w-auto flex-col overflow-hidden rounded-xl bg-paper p-0 text-ink shadow-over ring-1 ring-line sm:w-[28rem] [&:popover-open]:flex"
      >
        <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-2">
          <h2 className="font-display text-2xl text-ink">Notifications</h2>
          {unread > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="min-h-10 cursor-pointer rounded-sm text-[0.9375rem] font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
            >
              Mark all as read
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5">
          {latest.length === 0 ? (
            <p className="px-3 py-6 text-ink-soft">Nothing new.</p>
          ) : (
            now !== null && (
              <ul className="grid gap-0.5">
                {latest.map((notice) => (
                  <li key={notice.id}>
                    <NoticeRow notice={notice} now={now} onGo={close} />
                  </li>
                ))}
              </ul>
            )
          )}
        </div>
        <Link
          href={NOTIFICATIONS}
          onClick={close}
          className="flex min-h-13 shrink-0 items-center justify-center border-t border-line font-medium text-forest hover:bg-linen"
        >
          View all
        </Link>
      </div>
    </>
  );
}
