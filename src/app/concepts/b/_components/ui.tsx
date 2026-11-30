import { CalendarRange, Heart, Home, MessageCircle, Network, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { brand } from "@/config/brand";
import { conceptHref } from "@/config/concepts";
import type { PageId } from "@/config/concepts";
import { family, privacyLevels } from "@/data/family";
import type { Memory, Person, PrivacyLevel } from "@/data/family";
import { currentUser, formatDate, getPerson } from "@/lib/memories";

/** Concept B · shared pieces: wordmark, pill buttons, chips, cards and the app shell. */

export function BWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      {brand.wordmark.first}
      <span className="text-b-accent"> {brand.wordmark.second}</span>
    </span>
  );
}

interface BButtonProps {
  href?: string;
  variant?: "solid" | "soft" | "white" | "outline";
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}

const buttonStyles = {
  solid: "bg-b-accent text-white hover:bg-b-accent-deep",
  soft: "bg-b-accent-soft text-b-accent-deep hover:bg-b-accent hover:text-white",
  white: "bg-white text-b-accent-deep hover:bg-b-accent-soft",
  outline: "border-2 border-b-line bg-b-card text-b-ink hover:border-b-accent",
};

/** Large pill buttons. A link when it has somewhere to go, otherwise a plain button. */
export function BButton({ href, variant = "solid", icon: Icon, children, className = "" }: BButtonProps) {
  const classes = `inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full px-7 text-[17px] font-bold transition-colors ${buttonStyles[variant]} ${className}`;
  const content = (
    <>
      {Icon ? <Icon className="h-5 w-5" aria-hidden /> : null}
      {children}
    </>
  );
  return href ? (
    <Link href={href} className={classes}>
      {content}
    </Link>
  ) : (
    <button type="button" className={classes}>
      {content}
    </button>
  );
}

export function BPrivacyChip({ level, className = "" }: { level: PrivacyLevel; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-b-accent-soft px-3 py-1.5 text-[14px] font-bold text-b-accent-deep ${className}`}
    >
      <PrivacyIcon level={level} className="h-4 w-4" />
      {privacyLevels[level].label}
    </span>
  );
}

export function BAvatar({ person, className = "h-10 w-10" }: { person: Person; className?: string }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full bg-b-line ${className}`}>
      <Photo
        id={person.photo}
        sizes="96px"
        alt=""
        className={`h-full w-full object-cover ${person.died ? "grayscale" : ""}`}
      />
    </span>
  );
}

/** A small uppercase label above a heading. */
export function BLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[14px] font-bold uppercase tracking-[0.08em] text-b-accent ${className}`}>{children}</p>
  );
}

/** One memory as a rounded card with the photo on top. */
export function BMemoryCard({ memory }: { memory: Memory }) {
  const author = getPerson(memory.authorId);
  return (
    <Link
      href={conceptHref("b", "memory", memory.id)}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-b-card shadow-b-card transition-transform hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo
          id={memory.cover}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <BPrivacyChip level={memory.privacy} className="absolute left-3 top-3 bg-white/95" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[15px] font-semibold text-b-muted">{formatDate(memory.date)}</p>
        <h3 className="mt-1 text-[21px] font-extrabold leading-snug tracking-tight">{memory.title}</h3>
        <div className="mt-auto flex items-center gap-2.5 pt-5 text-[15px] text-b-muted">
          <BAvatar person={author} className="h-8 w-8" />
          <span className="font-semibold text-b-ink">{author.firstName}</span>
          <span className="ml-auto inline-flex items-center gap-1.5">
            <Heart className="h-[18px] w-[18px]" aria-hidden /> {memory.hearts}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden /> {memory.comments.length}
          </span>
        </div>
      </div>
    </Link>
  );
}

const navItems: { page: PageId; label: string; icon: LucideIcon }[] = [
  { page: "home", label: "Home", icon: Home },
  { page: "timeline", label: "Timeline", icon: CalendarRange },
  { page: "tree", label: "Family tree", icon: Network },
];

/** The app shell of concept B: a sidebar on desktop, a tab bar on the phone. */
export function BShell({ active, children }: { active: PageId; children: ReactNode }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed bottom-0 left-0 top-[var(--proto-bar)] z-30 hidden w-[272px] flex-col border-r border-b-line bg-b-card px-5 py-7 lg:flex">
        <Link
          href={conceptHref("b")}
          className="px-3 text-[26px] leading-none"
          aria-label={`${brand.name}, back to the landing page`}
        >
          <BWordmark />
        </Link>
        <nav aria-label="Main" className="mt-9 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const isActive = item.page === active;
            return (
              <Link
                key={item.page}
                href={conceptHref("b", item.page)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[56px] items-center gap-3.5 rounded-2xl px-4 text-[18px] font-bold transition-colors ${
                  isActive ? "bg-b-accent-soft text-b-accent-deep" : "text-b-muted hover:bg-b-bg hover:text-b-ink"
                }`}
              >
                <item.icon className="h-6 w-6" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <BButton icon={Plus} className="mt-7 w-full">
          Add a memory
        </BButton>
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-b-bg p-3">
          <BAvatar person={currentUser} className="h-11 w-11" />
          <div className="leading-tight">
            <p className="text-[16px] font-bold">{currentUser.fullName}</p>
            <p className="text-[14px] text-b-muted">{family.name}</p>
          </div>
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="flex items-center justify-between px-5 pt-5 lg:hidden">
        <Link href={conceptHref("b")} className="text-[24px] leading-none" aria-label={`${brand.name}, back to the landing page`}>
          <BWordmark />
        </Link>
        <BAvatar person={currentUser} className="h-11 w-11" />
      </header>

      <main className="pb-32 lg:pb-16 lg:pl-[272px]">
        <div className="mx-auto max-w-[1040px] px-5 pt-7 sm:px-8 lg:pt-12">{children}</div>
      </main>

      {/* Phone tab bar */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-b-line bg-b-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden"
      >
        {navItems.slice(0, 2).map((item) => (
          <TabLink key={item.page} item={item} active={item.page === active} />
        ))}
        <button type="button" className="flex min-h-[60px] flex-col items-center justify-center gap-1 text-[13px] font-bold text-b-accent-deep">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-b-accent text-white">
            <Plus className="h-5 w-5" aria-hidden />
          </span>
          Add
        </button>
        <TabLink item={{ ...navItems[2], label: "Family" }} active={active === "tree"} />
      </nav>
    </>
  );
}

function TabLink({ item, active }: { item: (typeof navItems)[number]; active: boolean }) {
  return (
    <Link
      href={conceptHref("b", item.page)}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl text-[13px] font-bold ${
        active ? "bg-b-accent-soft text-b-accent-deep" : "text-b-muted"
      }`}
    >
      <item.icon className="h-6 w-6" aria-hidden />
      {item.label}
    </Link>
  );
}
