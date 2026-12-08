import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";
import { MobileMenu } from "./mobile-menu";

const pages = [
  { href: "/#tree", label: "Family Tree" },
  { href: "/#timeline", label: "Timeline" },
  { href: "/about", label: "About us" },
];

/** The top of every page a visitor can see without an account. */
export function SiteHeader({ tone = "dark", current }: { tone?: "light" | "dark"; current?: string }) {
  const dark = tone === "dark";
  return (
    <header className={cn("relative z-30", dark ? "bg-forest text-on-forest" : "bg-ivory text-ink")}>
      <div className="page-wrap flex items-center justify-between gap-x-6 py-4 lg:min-h-21 lg:py-0">
        <Link href="/" className="inline-flex min-h-tap items-center rounded-sm">
          <Wordmark tone={tone} className="max-sm:gap-2" />
        </Link>
        <nav aria-label="Main" className="max-lg:hidden">
          <ul className="flex justify-center gap-8 text-sm">
            {pages.map((page) => (
              <li key={page.href}>
                <Link
                  href={page.href}
                  aria-current={page.href === current ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-tap items-center whitespace-nowrap underline-offset-8 hover:underline aria-[current]:underline",
                    dark
                      ? "text-on-forest-soft decoration-gold hover:text-on-forest aria-[current]:text-on-forest"
                      : "text-ink-soft decoration-gold hover:text-forest aria-[current]:text-forest",
                  )}
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/login"
            className={cn(
              "inline-flex min-h-tap items-center px-1 text-sm max-lg:hidden whitespace-nowrap underline-offset-8 hover:underline",
              dark ? "text-on-forest-soft hover:text-on-forest" : "text-ink-soft hover:text-forest",
            )}
          >
            Log in
          </Link>
          <ButtonLink
            variant={dark ? "gold" : "primary"}
            href="/signup"
            className="min-h-tap px-5 py-2 text-sm whitespace-nowrap max-sm:hidden"
          >
            Start your family space
          </ButtonLink>
          <MobileMenu pages={pages} current={current} dark={dark} />
        </div>
      </div>
    </header>
  );
}
