"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CountBadge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { NOTIFICATIONS } from "@/features/app-shell/places";
import { NoticeRow } from "./notice-row";
import { markAllRead, useNotifications, useNow } from "./notifications";

/** How many the bell's list shows; the Notifications page has the rest. */
const LATEST = 5;

/** The gold number on the bell, and beside Notifications in the side bar. Nothing when all is read. */
export function UnreadCount({ unread, className }: { unread: number; className?: string }) {
  if (!unread) return null;
  return <CountBadge count={unread} className={className} />;
}

/**
 * The bell at the top on a phone or tablet. It opens the latest notifications under the top bar, with a way to the
 * full page. On a computer, Notifications is a link in the side bar like the other places.
 */
export function NotificationBell({ className, here }: { className: string; here: boolean }) {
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
    // Placed each time it opens, under the top bar.
    function place() {
      const field = opener.current?.getBoundingClientRect();
      if (!node || !field) return;
      const style = node.style;
      style.inset = "auto";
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
    // Older iPhones don't close it on a tap elsewhere, as other browsers do on their own.
    function onAway(event: PointerEvent) {
      const at = event.target as Node;
      if (node?.matches(":popover-open") && !node.contains(at) && !opener.current?.contains(at)) node.hidePopover();
    }
    node.addEventListener("beforetoggle", onBefore);
    node.addEventListener("toggle", onToggle);
    addEventListener("resize", onResize);
    document.addEventListener("pointerdown", onAway);
    return () => {
      node.removeEventListener("beforetoggle", onBefore);
      node.removeEventListener("toggle", onToggle);
      removeEventListener("resize", onResize);
      document.removeEventListener("pointerdown", onAway);
    };
  }, []);

  const close = () => panel.current?.hidePopover();

  return (
    <>
      <button
        ref={opener}
        type="button"
        data-tour="notifications"
        popoverTarget={`${id}-list`}
        aria-expanded={open}
        aria-current={here ? "page" : undefined}
        aria-label={words}
        className={cn(className, "cursor-pointer", open && "bg-sage-light")}
      >
        <Bell aria-hidden="true" className="size-6.5" strokeWidth={1.75} />
        <UnreadCount unread={unread} className="absolute -top-0.5 -right-0.5 ring-2 ring-ivory" />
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
              className="min-h-10 cursor-pointer rounded-sm text-sm font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
            >
              Mark all as read
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-0.5 pb-2">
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
