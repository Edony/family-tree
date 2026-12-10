"use client";

import {
  ChevronsLeft,
  ChevronsRight,
  History,
  House,
  Inbox,
  LayoutDashboard,
  Settings,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RingMark, Wordmark } from "@/components/brand/wordmark";
import { platform } from "@/config/platform";
import { CountBadge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { sideTip, tip, toggleSidebar } from "@/features/app-shell/sidebar-fold";
import { MoreMenu } from "@/features/app-shell/more-menu";
import { AdminMenu } from "./admin-menu";
import { useWaiting } from "./admin-store";

export const ADMIN = "/admin";
export const REQUESTS = `${ADMIN}/requests`;

const places: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: ADMIN, label: "Dashboard", Icon: LayoutDashboard },
  { href: `${ADMIN}/users`, label: "Users", Icon: UsersRound },
  { href: `${ADMIN}/families`, label: "Families", Icon: House },
  { href: REQUESTS, label: "Requests", Icon: Inbox },
  { href: `${ADMIN}/activity`, label: "Activity", Icon: History },
  { href: `${ADMIN}/settings`, label: "Settings", Icon: Settings },
];

const isHere = (pathname: string, href: string) =>
  href === ADMIN ? pathname === ADMIN : pathname === href || pathname.startsWith(`${href}/`);

/** How many things wait for an answer, beside Requests. */
function Waiting({ className }: { className?: string }) {
  const { ready, reports } = useWaiting();
  const count = ready + reports;
  if (!count) return null;
  return (
    <>
      <CountBadge count={count} className={className} />
      <span className="sr-only">, {count} waiting</span>
    </>
  );
}

/**
 * The admin area, for the platform's own team. It wears the family app's side bar, which can be made narrow in the
 * same way, but holds no family: only the team's places. On a phone or tablet they sit in a bar at the bottom.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div
      data-app-shell
      className="min-h-dvh bg-ivory text-ink lg:pl-72 lg:motion-safe:transition-[padding] lg:folded:pl-20"
    >
      <a
        href="#admin-content"
        className="sr-only z-50 rounded-full bg-forest px-5 py-3 text-on-forest focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the page
      </a>
      <SideBar pathname={pathname} />
      <TopBar />
      <main
        id="admin-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-5 pt-8 pb-16 outline-none max-lg:pb-32 sm:px-8 lg:px-12 lg:pt-12"
      >
        {children}
      </main>
      <BottomBar pathname={pathname} />
    </div>
  );
}

const link =
  "group relative flex min-h-12 items-center gap-3.5 rounded-lg px-3 text-[1.0625rem] whitespace-nowrap transition-colors hover:bg-on-forest/8 hover:text-on-forest " +
  "aria-[current]:bg-on-forest/12 aria-[current]:font-medium aria-[current]:text-on-forest aria-[current]:[&_svg]:text-gold-bright " +
  "aria-[current]:before:absolute aria-[current]:before:inset-y-2.5 aria-[current]:before:-left-5 aria-[current]:before:w-1 aria-[current]:before:rounded-r-full aria-[current]:before:bg-gold " +
  "folded:justify-center folded:px-0 folded:aria-[current]:before:-left-4 [&_svg]:size-5.5 [&_svg]:shrink-0";

function SideBar({ pathname }: { pathname: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-72 flex-col overflow-y-auto bg-forest px-5 pt-7 pb-5 text-on-forest-soft max-lg:hidden motion-safe:transition-[width] folded:w-20 folded:overflow-visible folded:px-4">
      <div className="flex items-center justify-between gap-2 folded:flex-col folded:gap-3">
        <Link href={ADMIN} className="rounded-md px-1 folded:px-0">
          <Wordmark tone="dark" className="folded:hidden" />
          <RingMark className="hidden size-10 text-on-forest folded:block" />
          <span className="sr-only">{platform.name}: Dashboard</span>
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

      <nav aria-label="Main" className="mt-7 border-t border-on-forest-soft/15 pt-6">
        <ul className="grid gap-1">
          {places.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={isHere(pathname, href) ? "page" : undefined} className={link}>
                <Icon aria-hidden="true" strokeWidth={1.75} />
                <span className={sideTip}>{label}</span>
                {href === REQUESTS && (
                  <Waiting className="ml-auto folded:absolute folded:top-0.5 folded:right-0.5 folded:ml-0" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto border-t border-on-forest-soft/15 pt-4">
        <AdminMenu inSidebar />
      </div>
    </aside>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-17 items-center gap-2 border-b border-line bg-ivory/95 pr-3 pl-4 backdrop-blur-sm sm:pr-5 sm:pl-6 lg:hidden">
      <Link href={ADMIN} className="flex min-w-0 flex-1 items-center rounded-md py-1">
        <Wordmark />
        <span className="sr-only">: Dashboard</span>
      </Link>
      <AdminMenu />
    </header>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-5">
        {places.slice(0, 4).map(({ href, label, Icon }) => {
          const here = isHere(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[4.75rem] flex-col items-center justify-center gap-1 px-1 text-center text-sm leading-tight",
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
                {label}
                {href === REQUESTS && <Waiting className="absolute top-2 left-[calc(50%+0.75rem)]" />}
              </Link>
            </li>
          );
        })}
        <li>
          <MoreMenu here={(href) => isHere(pathname, href)} items={places.slice(4)} />
        </li>
      </ul>
    </nav>
  );
}

/** The title of an admin page, with what sits beside it. */
export function AdminTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-light text-forest">{children}</h1>
      {aside}
    </div>
  );
}
