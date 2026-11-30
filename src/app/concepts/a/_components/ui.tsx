import Link from "next/link";
import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { brand } from "@/config/brand";
import { conceptHref } from "@/config/concepts";
import type { PageId } from "@/config/concepts";
import { family, privacyLevels } from "@/data/family";
import type { Memory, PrivacyLevel } from "@/data/family";
import type { PhotoKey } from "@/data/photos";
import { formatDate, getPerson } from "@/lib/memories";

/** Concept A · shared pieces: wordmark, buttons, prints, badges and the page shell. */

export function AWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-a-display font-medium tracking-tight ${className}`}>
      {brand.wordmark.first} <em className="font-normal text-a-accent">{brand.wordmark.second}</em>
    </span>
  );
}

export function AKicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`a-caps text-[13px] text-a-soft sm:text-[14px] ${className}`}>{children}</p>;
}

interface AButtonProps {
  href?: string;
  variant?: "solid" | "outline";
  children: ReactNode;
  className?: string;
}

/** Square, ink-filled buttons. A link when it has somewhere to go, otherwise a plain button. */
export function AButton({ href, variant = "solid", children, className = "" }: AButtonProps) {
  const style =
    variant === "solid"
      ? "bg-a-ink text-a-page hover:bg-a-accent-deep"
      : "border border-a-ink text-a-ink hover:bg-a-ink hover:text-a-page";
  const classes = `inline-flex min-h-[56px] items-center justify-center px-8 font-a-display text-[19px] transition-colors ${style} ${className}`;
  return href ? (
    <Link href={href} className={classes}>
      {children}
    </Link>
  ) : (
    <button type="button" className={classes}>
      {children}
    </button>
  );
}

/** A quiet text link with an arrow, for secondary actions. */
export function ATextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[48px] items-center gap-2 font-a-display text-[19px] text-a-accent underline decoration-a-accent/40 underline-offset-[6px] hover:decoration-a-accent"
    >
      {children} <span aria-hidden>&rarr;</span>
    </Link>
  );
}

interface APrintProps {
  id: PhotoKey;
  ratio?: string;
  caption?: ReactNode;
  sizes?: string;
  eager?: boolean;
  className?: string;
}

/** A photograph mounted on a paper card, with an optional handwritten-style caption. */
export function APrint({ id, ratio = "aspect-[4/3]", caption, sizes, eager, className = "" }: APrintProps) {
  return (
    <figure className={className}>
      <div className="a-print">
        <div className={`overflow-hidden ${ratio}`}>
          <Photo id={id} sizes={sizes} eager={eager} className="h-full w-full object-cover" />
        </div>
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center text-[15px] italic leading-snug text-a-soft sm:text-[16px]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function APrivacyBadge({ level, className = "" }: { level: PrivacyLevel; className?: string }) {
  return (
    <span
      className={`a-caps inline-flex items-center gap-2 border border-a-ink/25 bg-a-page px-3 py-1.5 text-[12px] font-semibold text-a-ink ${className}`}
    >
      <PrivacyIcon level={level} className="h-4 w-4 text-a-accent" />
      {privacyLevels[level].label}
    </span>
  );
}

/** A thin rule with a small ornament in the middle. */
export function AOrnament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-5 text-a-accent ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-a-rule" />
      <span className="font-a-display text-xl leading-none">&#10086;</span>
      <span className="h-px flex-1 bg-a-rule" />
    </div>
  );
}

/** One memory as an editorial entry: print on top, words below. */
export function AMemoryEntry({ memory, large = false }: { memory: Memory; large?: boolean }) {
  const author = getPerson(memory.authorId);
  return (
    <Link href={conceptHref("a", "memory", memory.id)} className="group block">
      <APrint
        id={memory.cover}
        ratio={large ? "aspect-[3/2]" : "aspect-[4/3]"}
        sizes={large ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 1024px) 420px, 100vw"}
      />
      <AKicker className="mt-5">{formatDate(memory.date)}</AKicker>
      <h3
        className={`mt-2 font-a-display leading-[1.15] text-a-ink decoration-a-accent/50 underline-offset-4 group-hover:underline ${
          large ? "text-[2rem] sm:text-[2.6rem]" : "text-[1.6rem]"
        }`}
      >
        {memory.title}
      </h3>
      <p className="mt-3 text-a-ink/85">{memory.excerpt}</p>
      <p className="mt-3 text-[16px] italic text-a-soft">
        Told by {author.firstName} &middot; {privacyLevels[memory.privacy].label}
      </p>
    </Link>
  );
}

const navItems: { page: PageId; label: string }[] = [
  { page: "home", label: "Home" },
  { page: "timeline", label: "Timeline" },
  { page: "tree", label: "Family tree" },
];

/** The app shell of concept A: a centred masthead, like the title page of a book. */
export function AShell({ active, children }: { active: PageId; children: ReactNode }) {
  return (
    <>
      <header className="border-b border-a-rule">
        <div className="mx-auto max-w-6xl px-4 pt-7 text-center sm:pt-9">
          <Link
            href={conceptHref("a")}
            className="inline-block"
            aria-label={`${brand.name}, back to the landing page`}
          >
            <AWordmark className="text-[2.1rem] leading-none sm:text-[2.6rem]" />
          </Link>
          <AKicker className="mt-2">{family.name} &middot; A private album</AKicker>
          <nav aria-label="Main" className="mt-5 flex justify-center">
            {navItems.map((item) => {
              const isActive = item.page === active;
              return (
                <Link
                  key={item.page}
                  href={conceptHref("a", item.page)}
                  aria-current={isActive ? "page" : undefined}
                  className={`a-caps -mb-px flex min-h-[54px] items-center border-b-2 px-4 text-[14px] font-semibold transition-colors sm:px-8 sm:text-[15px] ${
                    isActive
                      ? "border-a-accent text-a-ink"
                      : "border-transparent text-a-soft hover:text-a-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-24 border-t border-a-rule">
        <div className="mx-auto max-w-6xl px-5 py-10 text-center">
          <AWordmark className="text-2xl" />
          <p className="mt-2 text-[16px] italic text-a-soft">
            Only the {family.shortName} family can see these pages.
          </p>
        </div>
      </footer>
    </>
  );
}
