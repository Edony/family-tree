import Link from "next/link";
import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { brand } from "@/config/brand";
import { conceptHref } from "@/config/concepts";
import type { PageId } from "@/config/concepts";
import { family, privacyLevels } from "@/data/family";
import type { Memory, Person, PrivacyLevel } from "@/data/family";
import type { PhotoKey } from "@/data/photos";
import { currentUser, formatDate, getPerson } from "@/lib/memories";

/** Concept D · shared pieces: wordmark, buttons, labels, arches, cards and the page shell. */

export function DWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-d-display font-semibold tracking-tight ${className}`}>
      {brand.wordmark.first} <em className="font-medium text-d-gold-light">{brand.wordmark.second}</em>
    </span>
  );
}

interface DLabelProps {
  children: ReactNode;
  /** For use on forest green. */
  light?: boolean;
  /** Centred, with a gold line on both sides. */
  center?: boolean;
  className?: string;
}

/** Small gold capitals with a short gold line: the quiet signature of this concept. */
export function DLabel({ children, light = false, center = false, className = "" }: DLabelProps) {
  const line = <span className={`h-px w-8 shrink-0 ${light ? "bg-d-gold-light/70" : "bg-d-gold"}`} aria-hidden />;
  return (
    <p
      className={`d-caps flex items-center gap-3 text-[13px] ${light ? "text-d-gold-light" : "text-d-gold-deep"} ${
        center ? "justify-center" : ""
      } ${className}`}
    >
      {line}
      <span>{children}</span>
      {center ? line : null}
    </p>
  );
}

interface DButtonProps {
  href?: string;
  variant?: "forest" | "cream" | "outline" | "outline-light";
  children: ReactNode;
  className?: string;
}

const buttonStyles = {
  forest: "bg-d-forest text-d-cream hover:bg-d-forest-deep",
  cream: "bg-d-cream text-d-forest hover:bg-white",
  outline: "border border-d-forest/45 text-d-forest hover:bg-d-forest hover:text-d-cream",
  "outline-light": "border border-d-cream/50 text-d-cream hover:bg-d-cream/10",
};

/** Softly rounded buttons. A link when it has somewhere to go, otherwise a plain button. */
export function DButton({ href, variant = "forest", children, className = "" }: DButtonProps) {
  const classes = `inline-flex min-h-[56px] items-center justify-center rounded-[10px] px-7 text-[17px] font-semibold transition-colors ${buttonStyles[variant]} ${className}`;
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

export function DPrivacyBadge({
  level,
  light = false,
  className = "",
}: {
  level: PrivacyLevel;
  light?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[14px] font-semibold ${
        light ? "border-d-gold-light/60 text-d-cream" : "border-d-gold/70 bg-d-ivory text-d-forest"
      } ${className}`}
    >
      <PrivacyIcon level={level} className={`h-4 w-4 ${light ? "text-d-gold-light" : "text-d-gold-deep"}`} />
      {privacyLevels[level].label}
    </span>
  );
}

/** A photograph in an arch, like a doorway at home. Give it a width and an aspect ratio. */
export function DArch({
  id,
  className = "",
  sizes,
  eager,
  framed = false,
  muted = false,
}: {
  id: PhotoKey;
  className?: string;
  sizes?: string;
  eager?: boolean;
  /** Adds the thin gold line around the arch. */
  framed?: boolean;
  /** Black and white, for someone who has passed away. */
  muted?: boolean;
}) {
  return (
    <div className={`${framed ? "d-arch-frame" : ""} ${className}`}>
      <div className="d-arch h-full w-full bg-d-sand">
        <Photo
          id={id}
          sizes={sizes}
          eager={eager}
          className={`h-full w-full object-cover ${muted ? "grayscale" : ""}`}
        />
      </div>
    </div>
  );
}

export function DAvatar({ person, className = "h-10 w-10" }: { person: Person; className?: string }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full bg-d-sand ring-1 ring-d-gold/60 ${className}`}>
      <Photo
        id={person.photo}
        sizes="96px"
        alt=""
        className={`h-full w-full object-cover ${person.died ? "grayscale" : ""}`}
      />
    </span>
  );
}

/** One memory as a keepsake card: photograph on top, serif title below. */
export function DMemoryCard({ memory }: { memory: Memory }) {
  const author = getPerson(memory.authorId);
  return (
    <Link
      href={conceptHref("d", "memory", memory.id)}
      className="group flex flex-col overflow-hidden rounded-[16px] border border-d-line bg-d-ivory shadow-d-card"
    >
      <div className="aspect-[3/2] overflow-hidden">
        <Photo
          id={memory.cover}
          sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="d-caps text-[12px] text-d-gold-deep">{formatDate(memory.date)}</p>
        <h3 className="mt-2 font-d-display text-[1.75rem] font-semibold leading-[1.1] text-d-forest group-hover:underline group-hover:decoration-d-gold group-hover:underline-offset-4">
          {memory.title}
        </h3>
        <p className="mt-3 text-[17px] leading-relaxed text-d-soft">{memory.excerpt}</p>
        <div className="mt-auto flex items-center gap-2.5 pt-5 text-[15px] text-d-soft">
          <DAvatar person={author} className="h-8 w-8" />
          <span>
            Told by <span className="font-semibold text-d-ink">{author.firstName}</span> &middot;{" "}
            {privacyLevels[memory.privacy].label}
          </span>
        </div>
      </div>
    </Link>
  );
}

const navItems: { page: PageId; label: string }[] = [
  { page: "home", label: "Home" },
  { page: "timeline", label: "Timeline" },
  { page: "tree", label: "Family tree" },
];

/** The app shell of concept D: one forest green bar across the top, and a matching footer. */
export function DShell({ active, children }: { active: PageId; children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100svh-var(--proto-bar))] flex-col">
      <header className="z-30 bg-d-forest text-d-cream md:sticky md:top-[var(--proto-bar)]">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
          <Link
            href={conceptHref("d")}
            className="py-1 text-[1.75rem] leading-none sm:text-[1.9rem]"
            aria-label={`${brand.name}, back to the landing page`}
          >
            <DWordmark />
          </Link>

          <nav aria-label="Main" className="ml-auto hidden items-center md:flex">
            {navItems.map((item) => (
              <NavLink key={item.page} item={item} active={item.page === active} />
            ))}
          </nav>

          <span className="ml-2 hidden lg:block">
            <DButton variant="cream" className="min-h-[48px] px-5">
              Add a memory
            </DButton>
          </span>
          <span className="ml-auto flex items-center gap-3 md:ml-2">
            <DAvatar person={currentUser} className="h-11 w-11" />
          </span>
        </div>

        {/* On the phone the three destinations sit in a row of their own */}
        <nav aria-label="Main" className="grid grid-cols-3 border-t border-d-cream/15 md:hidden">
          {navItems.map((item) => (
            <NavLink key={item.page} item={item} active={item.page === active} />
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-24 bg-d-forest-deep text-d-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-5 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
          <DWordmark className="text-[1.6rem]" />
          <p className="text-[16px] text-d-cream/75">Only the {family.shortName} family can see these pages.</p>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ item, active }: { item: (typeof navItems)[number]; active: boolean }) {
  return (
    <Link
      href={conceptHref("d", item.page)}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[52px] items-center justify-center border-b-2 px-4 text-[17px] font-medium transition-colors md:px-5 ${
        active
          ? "border-d-gold-light text-d-gold-light"
          : "border-transparent text-d-cream/85 hover:text-d-cream"
      }`}
    >
      {item.label}
    </Link>
  );
}
