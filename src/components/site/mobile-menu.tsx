"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";

interface MobileMenuProps {
  pages: Array<{ href: string; label: string }>;
  current?: string;
  dark: boolean;
}

/** The header's links behind one button, where there is no room to lay them out. */
export function MobileMenu({ pages, current, dark }: MobileMenuProps) {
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

  const close = () => setOpen(false);
  const Icon = open ? X : Menu;

  return (
    <div ref={holder} className="lg:hidden">
      <button
        ref={opener}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(!open)}
        className="-mr-3 grid size-12 cursor-pointer place-items-center rounded-full"
      >
        <Icon aria-hidden="true" size={28} strokeWidth={1.5} />
      </button>
      <div
        id="site-menu"
        hidden={!open}
        className={cn(
          "absolute inset-x-0 top-full z-30 border-t pt-2 pb-8 shadow-lifted",
          dark ? "border-on-forest-soft/20 bg-forest-deep" : "border-line bg-ivory",
        )}
      >
        <nav aria-label="Menu" className="page-wrap">
          <ul>
            {[...pages, { href: "/login", label: "Log in" }].map((page) => (
              <li key={page.href} className={cn("border-b", dark ? "border-on-forest-soft/20" : "border-line")}>
                <Link
                  href={page.href}
                  onClick={close}
                  aria-current={page.href === current ? "page" : undefined}
                  className="flex min-h-16 items-center font-display text-xl decoration-gold underline-offset-8 hover:underline aria-[current]:underline"
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink
            variant={dark ? "gold" : "primary"}
            href="/signup"
            onClick={close}
            className="mt-6 w-full sm:hidden"
          >
            Start your family space
          </ButtonLink>
        </nav>
      </div>
    </div>
  );
}
