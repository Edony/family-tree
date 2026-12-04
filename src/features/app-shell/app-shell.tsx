"use client";

import { Bell, ChevronsLeft, Mail, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RingMark, Wordmark } from "@/components/brand/wordmark";
import { platform } from "@/config/platform";
import { cn } from "@/lib/cn";
import { LETTERS } from "@/features/letters/letters";
import { WaitingCount } from "@/features/letters/waiting-count";
import { ADD_MEMORY, HOME, NOTIFICATIONS, isHere, places, session } from "./places";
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
    <div className="min-h-dvh bg-ivory text-ink lg:pl-72 lg:motion-safe:transition-[padding] lg:folded:pl-20">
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

function FamilyName({ dark }: { dark?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-3 folded:justify-center">
      <span className="relative size-10 shrink-0 overflow-hidden rounded-md ring-1 ring-gold/50">
        <Image src={session.cover} alt="" fill sizes="80px" className="object-cover" />
      </span>
      <span
        className={cn(
          "truncate font-display text-xl leading-tight folded:sr-only",
          dark ? "text-on-forest" : "text-forest",
        )}
      >
        {session.family}
      </span>
    </span>
  );
}

function Count({ className }: { className?: string }) {
  if (!session.unread) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid min-w-6 place-items-center rounded-full bg-gold px-1.5 text-sm leading-6 font-semibold text-forest-deep lining-nums",
        className,
      )}
    >
      {session.unread}
    </span>
  );
}

const unreadWords = session.unread ? `, ${session.unread} unread` : "";

function SideBar({ pathname }: { pathname: string }) {
  const link =
    "group relative flex min-h-12 items-center gap-3.5 rounded-lg px-3 text-[1.0625rem] whitespace-nowrap transition-colors hover:bg-on-forest/8 hover:text-on-forest " +
    "aria-[current]:bg-on-forest/12 aria-[current]:font-medium aria-[current]:text-on-forest aria-[current]:[&_svg]:text-gold-bright " +
    "aria-[current]:before:absolute aria-[current]:before:inset-y-2.5 aria-[current]:before:-left-5 aria-[current]:before:w-1 aria-[current]:before:rounded-r-full aria-[current]:before:bg-gold " +
    "folded:justify-center folded:px-0 folded:aria-[current]:before:-left-4 [&_svg]:size-5.5 [&_svg]:shrink-0";
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 flex w-72 flex-col overflow-y-auto bg-forest px-5 pt-7 pb-5 text-on-forest-soft max-lg:hidden motion-safe:transition-[width] folded:w-20 folded:overflow-visible folded:px-4">
        <Link href={HOME} className="self-start rounded-md px-1 folded:self-center folded:px-0">
          <Wordmark tone="dark" className="folded:hidden" />
          <RingMark className="hidden size-10 text-on-forest folded:block" />
          <span className="sr-only">{platform.name}: Home</span>
        </Link>
        <div className="mt-7 border-y border-on-forest-soft/15 py-4">
          <FamilyName dark />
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
          </ul>
        </nav>

        <div className="mt-auto grid gap-2 border-t border-on-forest-soft/15 pt-4">
          <Link
            href={NOTIFICATIONS}
            aria-current={isHere(pathname, NOTIFICATIONS) ? "page" : undefined}
            className={link}
          >
            <Bell aria-hidden="true" strokeWidth={1.75} />
            <span className={sideTip}>
              Notifications<span className="sr-only">{unreadWords}</span>
            </span>
            <Count className="ml-auto folded:absolute folded:top-0.5 folded:right-0.5 folded:ml-0" />
          </Link>
          <ProfileMenu inSidebar />
        </div>
      </aside>

      <button
        type="button"
        onClick={toggleSidebar}
        className="group fixed top-8 left-[16.75rem] z-30 grid size-10 cursor-pointer place-items-center rounded-full bg-paper text-forest shadow-soft ring-1 ring-line transition-colors hover:bg-gold-soft max-lg:hidden motion-safe:transition-[left] folded:left-[3.75rem]"
      >
        <ChevronsLeft aria-hidden="true" className="size-5 folded:rotate-180" strokeWidth={2} />
        <span className={tip}>
          <span className="folded:hidden">Make the side bar narrow</span>
          <span className="hidden folded:inline">Make the side bar wide</span>
        </span>
      </button>
    </>
  );
}

function TopBar({ pathname }: { pathname: string }) {
  const atBell = isHere(pathname, NOTIFICATIONS);
  return (
    <header className="sticky top-0 z-20 flex h-17 items-center gap-2 border-b border-line bg-ivory/95 pr-3 pl-4 backdrop-blur-sm sm:pr-5 sm:pl-6 lg:hidden">
      <Link href={HOME} className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-1">
        <RingMark className="text-forest" />
        <span className="sr-only">{platform.name}: Home. </span>
        <span className="h-7 w-px shrink-0 bg-line" aria-hidden="true" />
        <span className="truncate font-display text-xl text-forest">{session.family}</span>
      </Link>
      <Link
        href={NOTIFICATIONS}
        aria-current={atBell ? "page" : undefined}
        className={cn(
          "relative grid size-12 shrink-0 place-items-center rounded-full text-forest hover:bg-linen",
          atBell && "bg-sage-light",
        )}
      >
        <Bell aria-hidden="true" className="size-6.5" strokeWidth={1.75} />
        <span className="sr-only">Notifications{unreadWords}</span>
        <Count className="absolute -top-0.5 -right-0.5 ring-2 ring-ivory" />
      </Link>
      <ProfileMenu />
    </header>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  // Writing a memory, new or changed, its own Save buttons sit where this one would.
  const adding = isHere(pathname, ADD_MEMORY) || /^\/memories\/[^/]+\/edit$/.test(pathname);
  return (
    <>
      {!adding && (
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
          {places.map(({ href, label, short, Icon }) => {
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
        </ul>
      </nav>
    </>
  );
}
