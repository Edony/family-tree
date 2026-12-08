"use client";

import { ChevronDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar, menuPanel, menuRow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { sideTip } from "@/features/app-shell/sidebar-fold";
import { nameOf, useAdmin } from "./admin-store";

export const PROFILE = "/admin/profile";

/**
 * The admin's face opens My profile and Log out, as the member's does in the family app.
 * In the side bar it shows the name and opens upwards; on a phone it is the face alone, top right.
 */
export function AdminMenu({ inSidebar = false }: { inSidebar?: boolean }) {
  const id = useId();
  const pathname = usePathname();
  const { me } = useAdmin();
  const name = nameOf(me);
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

  const here = pathname === PROFILE;
  const item = cn(menuRow, "[&_svg]:size-5 [&_svg]:text-walnut");

  return (
    <div ref={holder} className="relative">
      <button
        ref={opener}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={inSidebar ? undefined : `${name}: your profile`}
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
          name={name}
          photo={me.photo}
          size="sm"
          decorative
          className={cn(!inSidebar && here && "ring-3 ring-gold")}
        />
        {inSidebar && (
          <>
            <span className={cn("min-w-0 flex-1 truncate font-medium", sideTip)}>{name}</span>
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
        className={cn(menuPanel, "w-64", inSidebar ? "bottom-full left-0 mt-0 mb-2" : "top-full right-0")}
      >
        {!inSidebar && <p className="truncate px-3 pt-2 pb-3 font-display text-xl text-forest">{name}</p>}
        <ul>
          <li>
            <Link
              href={PROFILE}
              onClick={() => setOpen(false)}
              aria-current={here ? "page" : undefined}
              className={item}
            >
              <UserRound aria-hidden="true" />
              My profile
            </Link>
          </li>
          <li className="mt-1 border-t border-line pt-1">
            <Link href="/" onClick={() => setOpen(false)} className={item}>
              <LogOut aria-hidden="true" />
              Log out
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
