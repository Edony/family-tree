"use client";

import { Ellipsis, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { menuPanel, menuRow } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface MorePlace {
  href: string;
  label: string;
  Icon: LucideIcon;
  /** A count beside it, such as the letters waiting */
  count?: ReactNode;
}

/**
 * The last place in a bottom bar: three dots that open a card with the places there is no room for.
 * The app's bar and the admin area's bar both end with it.
 */
export function MoreMenu({ items, here: isHere }: { items: MorePlace[]; here: (href: string) => boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const here = items.some((place) => isHere(place.href));

  // Going somewhere closes it.
  const [was, setWas] = useState(pathname);
  if (pathname !== was) {
    setWas(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (!holder.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={holder} className="relative">
      <button
        ref={opener}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((now) => !now)}
        className={cn(
          "flex min-h-[4.75rem] w-full cursor-pointer flex-col items-center justify-center gap-1 px-1 text-center text-sm leading-tight",
          here || open ? "font-semibold text-forest" : "text-ink-soft hover:text-forest",
        )}
      >
        <span
          data-tour-shape
          className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", here && "bg-sage-light")}
        >
          <Ellipsis aria-hidden="true" className="size-6" strokeWidth={here ? 2 : 1.75} />
        </span>
        More
      </button>
      {open && (
        <ul className={cn(menuPanel, "top-auto right-2 bottom-full mb-2 w-64")}>
          {items.map(({ href, label, Icon, count }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={isHere(href) ? "page" : undefined}
                className={cn(menuRow, "[&_svg]:size-5 [&_svg]:text-walnut")}
              >
                <Icon aria-hidden="true" />
                {label}
                {count}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
