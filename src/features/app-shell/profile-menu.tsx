"use client";

import { ChevronDown, LogOut, Mail, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { LETTERS } from "@/features/letters/letters";
import { WaitingCount } from "@/features/letters/waiting-count";
import { LOG_OUT, isHere, session, yours } from "./places";
import { sideTip } from "./sidebar-fold";

const icons = { "/profile": UserRound, "/settings": Settings } as Record<string, typeof UserRound>;

/**
 * The member's face opens My profile, Account settings and Log out.
 * In the side bar it shows the name and opens upwards; on a phone it is the face alone, top right.
 */
export function ProfileMenu({ inSidebar = false }: { inSidebar?: boolean }) {
  const id = useId();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    }
    function onOutside(event: Event) {
      if (!holder.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  const here = yours.some((item) => isHere(pathname, item.href));
  const item =
    "flex min-h-13 items-center gap-3 rounded-md px-3 text-base text-ink hover:bg-linen aria-[current]:font-medium aria-[current]:text-forest [&_svg]:size-5 [&_svg]:text-walnut";

  return (
    <div ref={holder} className="relative">
      <button
        ref={opener}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={inSidebar ? undefined : `${session.name}: your profile and settings`}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex cursor-pointer items-center rounded-full",
          inSidebar
            ? cn(
                "group relative w-full gap-3 rounded-xl p-2 text-left text-on-forest hover:bg-on-forest/8 folded:justify-center folded:p-1",
                (open || here) && "bg-on-forest/10",
              )
            : "size-12 justify-center",
        )}
      >
        <Avatar
          name={session.name}
          photo={session.photo}
          size="sm"
          decorative
          className={cn(!inSidebar && here && "ring-3 ring-gold")}
        />
        {inSidebar && (
          <>
            <span className={cn("min-w-0 flex-1 truncate font-medium", sideTip)}>{session.name}</span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-5 shrink-0 text-on-forest-soft transition-transform folded:hidden",
                !open && "rotate-180",
              )}
            />
          </>
        )}
      </button>
      <div
        id={`${id}-menu`}
        hidden={!open}
        className={cn(
          "absolute z-40 w-64 rounded-lg bg-paper p-2 text-ink shadow-over ring-1 ring-line",
          inSidebar ? "bottom-full left-0 mb-2" : "top-full right-0 mt-2",
        )}
      >
        {!inSidebar && <p className="truncate px-3 pt-2 pb-3 font-display text-xl text-forest">{session.name}</p>}
        <ul>
          {/* On a phone the bottom bar has no room for it, so the letters are here as well. */}
          {!inSidebar && (
            <li>
              <Link
                href={LETTERS}
                onClick={() => setOpen(false)}
                aria-current={isHere(pathname, LETTERS) ? "page" : undefined}
                className={item}
              >
                <Mail aria-hidden="true" />
                Letters for you
                <WaitingCount className="ml-auto" />
              </Link>
            </li>
          )}
          {yours.map(({ href, label }) => {
            const Icon = icons[href];
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={isHere(pathname, href) ? "page" : undefined}
                  className={item}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
          <li className="mt-1 border-t border-line pt-1">
            <Link href={LOG_OUT} onClick={() => setOpen(false)} className={item}>
              <LogOut aria-hidden="true" />
              Log out
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
