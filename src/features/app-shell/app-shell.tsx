"use client";

import { Bell, ChevronsLeft, ChevronsRight, Ellipsis, Mail, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { RingMark, Wordmark } from "@/components/brand/wordmark";
import { platform } from "@/config/platform";
import { menuPanel, menuRow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { LETTERS } from "@/features/letters/letters";
import { WaitingCount } from "@/features/letters/waiting-count";
import { NotificationBell, UnreadCount } from "@/features/notifications/notification-bell";
import { useNotifications } from "@/features/notifications/notifications";
import { ADD_MEMORY, HOME, NOTIFICATIONS, isHere, places } from "./places";
import { useFamilyLook } from "@/features/members/members-store";
import { ProfileMenu } from "./profile-menu";
import { sideTip, tip, toggleSidebar } from "./sidebar-fold";

/**
 * What surrounds every page of a signed-in member: where they can go, the bell and their profile.
 * On a computer it is a side bar, as in the Heartwood concept, which can be made narrow to its icons. On a phone or tablet the places sit at the bottom,
 * within reach of a thumb, and the family's name, the bell and the profile at the top.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div
      data-app-shell
      className="min-h-dvh bg-ivory text-ink lg:pl-72 lg:motion-safe:transition-[padding] lg:folded:pl-20"
    >
      <a
        href="#content"
        className="sr-only z-50 rounded-full bg-forest px-5 py-3 text-on-forest focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the page
      </a>
      <SideBar pathname={pathname} />
      <TopBar pathname={pathname} />
      <main id="content" tabIndex={-1} className="outline-none max-lg:pb-44">
        {children}
      </main>
      <BottomBar pathname={pathname} />
    </div>
  );
}

/** The family's cover photo with its name on it, at the top of the side bar; only the photo when the bar is narrow. */
function FamilyCover() {
  const look = useFamilyLook();
  return (
    <div className="relative h-24 overflow-hidden rounded-xl ring-1 ring-on-forest/10 folded:mx-auto folded:size-11 folded:rounded-lg">
      <Image
        src={look.cover}
        alt=""
        fill
        sizes="(min-width: 1024px) 15rem, 0px"
        unoptimized={!look.cover.startsWith("/")}
        className="object-cover"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-forest-deep/90 via-forest-deep/35 to-transparent folded:hidden"
      />
      <p className="absolute inset-x-4 bottom-2.5 truncate font-display text-2xl leading-tight text-on-forest folded:sr-only">
        {look.name}
      </p>
    </div>
  );
}

/** How many notifications are unread, beside Notifications in the side bar, as the letters waiting beside Letters. */
function SideUnread() {
  const { unread } = useNotifications();
  if (!unread) return null;
  return (
    <>
      <UnreadCount unread={unread} className="ml-auto folded:absolute folded:top-0.5 folded:right-0.5 folded:ml-0" />
      <span className="sr-only">, {unread} unread</span>
    </>
  );
}

function SideBar({ pathname }: { pathname: string }) {
  const link =
    "group relative flex min-h-12 items-center gap-3.5 rounded-lg px-3 text-[1.0625rem] whitespace-nowrap transition-colors hover:bg-on-forest/8 hover:text-on-forest " +
    "aria-[current]:bg-on-forest/12 aria-[current]:font-medium aria-[current]:text-on-forest aria-[current]:[&_svg]:text-gold-bright " +
    "aria-[current]:before:absolute aria-[current]:before:inset-y-2.5 aria-[current]:before:-left-5 aria-[current]:before:w-1 aria-[current]:before:rounded-r-full aria-[current]:before:bg-gold " +
    "folded:justify-center folded:px-0 folded:aria-[current]:before:-left-4 [&_svg]:size-5.5 [&_svg]:shrink-0";
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 flex w-72 flex-col overflow-y-auto bg-forest px-5 pt-7 pb-5 text-on-forest-soft max-lg:hidden motion-safe:transition-[width] folded:w-20 folded:overflow-visible folded:px-4">
        {/* The name, and beside it a small button that makes the bar narrow; when narrow, it sits under the mark. */}
        <div className="flex items-center justify-between gap-2 folded:flex-col folded:gap-3">
          <Link href={HOME} className="rounded-md px-1 folded:px-0">
            <Wordmark tone="dark" className="folded:hidden" />
            <RingMark className="hidden size-10 text-on-forest folded:block" />
            <span className="sr-only">{platform.name}: Home</span>
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            className="group relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-on-forest-soft/60 transition-colors hover:bg-on-forest/8 hover:text-on-forest [&_svg]:size-4"
          >
            <ChevronsLeft aria-hidden="true" strokeWidth={1.75} className="folded:hidden" />
            <ChevronsRight aria-hidden="true" strokeWidth={1.75} className="hidden folded:block" />
            <span className="sr-only folded:hidden">Make the side bar narrow</span>
            <span className={cn(tip, "hidden folded:block")}>Make the side bar wide</span>
          </button>
        </div>
        <div className="mt-7">
          <FamilyCover />
        </div>

        <nav aria-label="Main" className="mt-6">
          <ul className="grid gap-1">
            {places.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link href={href} aria-current={isHere(pathname, href) ? "page" : undefined} className={link}>
                  <Icon aria-hidden="true" strokeWidth={1.75} />
                  <span className={sideTip}>{label}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href={LETTERS} aria-current={isHere(pathname, LETTERS) ? "page" : undefined} className={link}>
                <Mail aria-hidden="true" strokeWidth={1.75} />
                <span className={sideTip}>Letters for you</span>
                <WaitingCount className="ml-auto folded:absolute folded:top-0.5 folded:right-0.5 folded:ml-0" />
              </Link>
            </li>
            <li>
              <Link
                href={NOTIFICATIONS}
                aria-current={isHere(pathname, NOTIFICATIONS) ? "page" : undefined}
                className={link}
              >
                <Bell aria-hidden="true" strokeWidth={1.75} />
                <span className={sideTip}>Notifications</span>
                <SideUnread />
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mt-auto border-t border-on-forest-soft/15 pt-4">
          <ProfileMenu inSidebar />
        </div>
      </aside>
    </>
  );
}

function TopBar({ pathname }: { pathname: string }) {
  const atBell = isHere(pathname, NOTIFICATIONS);
  const { name } = useFamilyLook();
  return (
    <header className="sticky top-0 z-20 flex h-17 items-center gap-2 border-b border-line bg-ivory/95 pr-3 pl-4 backdrop-blur-sm sm:pr-5 sm:pl-6 lg:hidden">
      <Link href={HOME} className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-1">
        <RingMark className="text-forest" />
        <span className="sr-only">{platform.name}: Home. </span>
        <span className="h-7 w-px shrink-0 bg-line" aria-hidden="true" />
        <span className="truncate font-display text-xl text-forest">{name}</span>
      </Link>
      <NotificationBell
        className="relative grid size-12 shrink-0 place-items-center rounded-full text-forest hover:bg-linen aria-[current]:bg-sage-light"
        here={atBell}
      />
      <ProfileMenu />
    </header>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  // Only on Home, where a computer has its own Add memory button at the top; the other pages have theirs in place.
  const home = isHere(pathname, HOME);
  return (
    <>
      {home && (
        <Link
          href={ADD_MEMORY}
          className="fixed right-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-30 flex min-h-14 items-center gap-2.5 rounded-full bg-gold pr-6 pl-5 text-lg font-medium text-forest-deep shadow-over transition-colors hover:bg-gold-bright sm:right-6 lg:hidden [&_svg]:size-6"
        >
          <Plus aria-hidden="true" strokeWidth={2.25} />
          Add memory
        </Link>
      )}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {places.slice(0, 4).map(({ href, label, short, Icon }) => {
            const here = isHere(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={here ? "page" : undefined}
                  className={cn(
                    "flex min-h-[4.75rem] flex-col items-center justify-center gap-1 px-1 text-center text-sm leading-tight",
                    here ? "font-semibold text-forest" : "text-ink-soft hover:text-forest",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-14 place-items-center rounded-full transition-colors",
                      here && "bg-sage-light",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-6" strokeWidth={here ? 2 : 1.75} />
                  </span>
                  <span className="sm:hidden">{short}</span>
                  <span className="max-sm:hidden">{label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <More pathname={pathname} />
          </li>
        </ul>
      </nav>
    </>
  );
}

/** The last place in the bottom bar: three dots that open a card with the places there is no room for. */
function More({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const vault = places[4];
  const rest = [
    { href: vault.href, label: vault.label, Icon: vault.Icon, count: null },
    { href: LETTERS, label: "Letters for you", Icon: Mail, count: <WaitingCount className="ml-auto" /> },
  ];
  const here = rest.some((place) => isHere(pathname, place.href));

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
          className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", here && "bg-sage-light")}
        >
          <Ellipsis aria-hidden="true" className="size-6" strokeWidth={here ? 2 : 1.75} />
        </span>
        More
      </button>
      {open && (
        <ul className={cn(menuPanel, "top-auto right-2 bottom-full mb-2 w-64")}>
          {rest.map(({ href, label, Icon, count }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={isHere(pathname, href) ? "page" : undefined}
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
