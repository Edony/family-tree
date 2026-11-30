import { Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { brand } from "@/config/brand";
import { conceptHref } from "@/config/concepts";
import type { PageId } from "@/config/concepts";
import { privacyLevels } from "@/data/family";
import type { Memory, Person, PrivacyLevel } from "@/data/family";
import { currentUser, formatDate, yearOf } from "@/lib/memories";

/** Concept C · shared pieces: wordmark, buttons, photo tiles and the floating dock. */

export function CWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-medium uppercase tracking-[0.34em] ${className}`}>
      {brand.wordmark.first}
      <span className="text-c-accent"> {brand.wordmark.second}</span>
    </span>
  );
}

export function CLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`c-label text-c-muted ${className}`}>{children}</p>;
}

interface CButtonProps {
  href?: string;
  variant?: "light" | "ghost" | "accent";
  children: ReactNode;
  className?: string;
}

const buttonStyles = {
  light: "bg-c-ink text-c-bg hover:bg-white",
  ghost: "border border-c-ink/60 bg-black/25 text-c-ink backdrop-blur-sm hover:border-c-ink hover:bg-black/45",
  accent: "bg-c-accent text-c-accent-ink hover:brightness-110",
};

/** Round, quiet buttons. A link when it has somewhere to go, otherwise a plain button. */
export function CButton({ href, variant = "light", children, className = "" }: CButtonProps) {
  const classes = `inline-flex min-h-[56px] items-center justify-center rounded-full px-8 text-[18px] font-medium transition-all ${buttonStyles[variant]} ${className}`;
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

export function CPrivacyTag({ level, className = "" }: { level: PrivacyLevel; className?: string }) {
  return (
    <span className={`c-label inline-flex items-center gap-2 text-c-accent ${className}`}>
      <PrivacyIcon level={level} className="h-4 w-4" />
      {privacyLevels[level].label}
    </span>
  );
}

export function CFace({ person, className = "h-12 w-12" }: { person: Person; className?: string }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full bg-c-raise ${className}`}>
      <Photo
        id={person.photo}
        sizes="96px"
        alt=""
        className={`h-full w-full object-cover ${person.died ? "grayscale" : ""}`}
      />
    </span>
  );
}

/** A memory as a photograph with its caption resting on the lower edge. */
export function CTile({
  memory,
  className = "",
  sizes = "(min-width: 640px) 50vw, 100vw",
  showYear = false,
  compact = false,
  eager = false,
}: {
  memory: Memory;
  className?: string;
  sizes?: string;
  showYear?: boolean;
  /** Smaller caption, for tiles that are narrow on the phone. */
  compact?: boolean;
  eager?: boolean;
}) {
  return (
    <Link href={conceptHref("c", "memory", memory.id)} className={`group relative block overflow-hidden bg-c-raise ${className}`}>
      <Photo
        id={memory.cover}
        sizes={sizes}
        eager={eager}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <span className="c-scrim absolute inset-0" aria-hidden />
      {showYear ? (
        <span className="absolute left-5 top-4 text-[2rem] font-light leading-none tabular-nums text-white drop-shadow-[0_1px_8px_rgb(0_0_0/0.6)] sm:left-8 sm:top-6 sm:text-[2.75rem]">
          {yearOf(memory.date)}
        </span>
      ) : null}
      <span className={`absolute inset-x-0 bottom-0 block ${compact ? "p-3.5 sm:p-7" : "p-5 sm:p-8"}`}>
        <span className={`c-label block text-c-ink/80 ${compact ? "max-sm:text-[11px] max-sm:tracking-[0.12em]" : ""}`}>
          {formatDate(memory.date)}
        </span>
        <span
          className={`mt-1.5 block font-light leading-[1.15] ${
            compact ? "text-[1.15rem] sm:text-[1.6rem]" : "text-[1.5rem] sm:text-[2rem]"
          }`}
        >
          {memory.title}
        </span>
        <CPrivacyTag level={memory.privacy} className={`mt-2.5 ${compact ? "max-sm:hidden" : ""}`} />
      </span>
    </Link>
  );
}

const dockItems: { page: PageId; label: string }[] = [
  { page: "home", label: "Home" },
  { page: "timeline", label: "Timeline" },
  { page: "tree", label: "Family" },
];

/**
 * The app shell of concept C: almost no chrome. A quiet wordmark over the
 * top of the page and a small dock floating at the bottom of the screen.
 */
export function CShell({ active, children }: { active: PageId; children: ReactNode }) {
  return (
    <div className="relative">
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 sm:px-8">
        <Link
          href={conceptHref("c")}
          className="py-2 text-[14px] drop-shadow-[0_1px_6px_rgb(0_0_0/0.7)] sm:text-[15px]"
          aria-label={`${brand.name}, back to the landing page`}
        >
          <CWordmark />
        </Link>
        <span className="flex items-center gap-3 text-[16px] drop-shadow-[0_1px_6px_rgb(0_0_0/0.7)]">
          <span className="hidden sm:inline">{currentUser.firstName}</span>
          <CFace person={currentUser} className="h-11 w-11 ring-1 ring-white/40" />
        </span>
      </header>

      <main className="pb-36">{children}</main>

      <nav
        aria-label="Main"
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-c-raise/90 p-1.5 shadow-[0_12px_40px_rgb(0_0_0/0.6)] backdrop-blur-xl sm:bottom-6"
      >
        {dockItems.map((item) => {
          const isActive = item.page === active;
          return (
            <Link
              key={item.page}
              href={conceptHref("c", item.page)}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[50px] items-center rounded-full px-4 text-[17px] font-medium transition-colors sm:px-6 ${
                isActive ? "bg-c-ink text-c-bg" : "text-c-ink hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          aria-label="Add a memory"
          title="Add a memory"
          className="ml-1 flex h-[50px] w-[50px] items-center justify-center rounded-full bg-c-accent text-c-accent-ink hover:brightness-110"
        >
          <Plus className="h-6 w-6" aria-hidden />
        </button>
      </nav>
    </div>
  );
}
