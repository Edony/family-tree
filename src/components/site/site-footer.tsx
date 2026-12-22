import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { platform } from "@/config/platform";
import { cn } from "@/lib/cn";

const pages = [
  { href: "/#tree", label: "Family Tree" },
  { href: "/#timeline", label: "Timeline" },
  { href: "/about", label: "About us" },
  { href: "/login", label: "Log in" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter({ tone = "dark" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <footer
      className={cn(
        "border-t text-sm max-sm:text-[0.8125rem]",
        dark ? "border-gold/25 bg-forest-deep text-on-forest-soft" : "border-line bg-ivory text-ink-soft",
      )}
    >
      <div className="page-wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8 max-sm:flex-col max-sm:gap-y-2 max-sm:text-center">
        {/* An empty address is the page you are on: it loads again, from the top. The logo in the header leads home. */}
        <a href="" className="inline-flex min-h-tap items-center rounded-sm">
          <Wordmark tone={tone} />
          <span className="sr-only">: this page again, from the top</span>
        </a>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 max-sm:justify-center max-sm:gap-x-5">
            {pages.map((page) => (
              <li key={page.href}>
                <Link
                  href={page.href}
                  className={cn(
                    "inline-flex min-h-tap items-center underline-offset-8 hover:underline",
                    dark ? "hover:text-on-forest" : "hover:text-forest",
                  )}
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>© 2026 {platform.name}</p>
      </div>
    </footer>
  );
}
