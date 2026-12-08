"use client";

import { ArrowRight, Feather, Mail, PencilLine, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, Button, ButtonLink } from "@/components/ui";
import { fullName, getPerson } from "@/data/mock-family";
import type { Memory } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { BackLink } from "@/features/app-shell/back-link";
import { InviteDialog } from "@/features/members/invite-dialog";
import { StatusBadge } from "@/features/members/member-card";
import { MEMBERS, todayHere } from "@/features/members/members-data";
import { MemoryCard } from "@/features/timeline/memory-card";
import { memoriesOf, yearOfMemory } from "@/features/timeline/timeline-data";
import { familyOf, sixteenOn, useProfile, type Profile } from "./profile-data";
import { EditProfileDialog } from "./profile-form";

/** Added to a link from Family members, so the profile can lead back there. */
export const FROM_MEMBERS = "from=members";

function BackToMembers() {
  const from = useSearchParams().get("from");
  return from === "members" ? <BackLink href={MEMBERS}>Family members</BackLink> : null;
}

/**
 * One person's page, read like a portrait of a life: their photo and dates, their story, the people they belong to,
 * and the memories they are in, year by year. It comes in three kinds: the member's own, a profile the family keeps
 * for someone without an account, and one kept in loving memory.
 */
export function PersonProfile({ id }: { id: string }) {
  const profile = useProfile(id);
  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 pt-10 pb-16 sm:px-8 lg:px-14 lg:pt-16">
        <h1 className="font-display text-4xl font-light text-forest">We couldn’t find this person</h1>
        <p className="mt-4 text-lg text-ink-soft">They may have been removed from the family.</p>
        <ButtonLink href={MEMBERS} variant="outline" className="mt-8">
          See the family
        </ButtonLink>
      </div>
    );
  }
  return <Portrait profile={profile} />;
}

function Portrait({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState<"edit" | "invite" | null>(null);
  const [round, setRound] = useState(0);
  const remembered = profile.status === "remembered";
  const kept = profile.status !== "member";
  const memories = profile.added ? [] : memoriesOf(getPerson(profile.id) ?? null);
  const ties = profile.added ? [] : familyOf(profile.id);
  const name = `${profile.firstName} ${profile.lastName}`;
  const opens = (what: "edit" | "invite") => {
    setRound((now) => now + 1);
    setOpen(what);
  };

  return (
    <article className="mx-auto w-full max-w-6xl px-5 pt-6 pb-16 sm:px-8 lg:px-14 lg:pt-10">
      <Suspense fallback={null}>
        <BackToMembers />
      </Suspense>

      <header className="mt-4 grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-12">
        <span
          className={cn(
            "relative mx-auto grid h-64 w-48 place-items-center overflow-hidden rounded-arch bg-sage-light shadow-lifted ring-1 ring-gold/30 sm:mx-0 lg:h-80 lg:w-60",
            remembered && "ring-2 ring-gold/60",
          )}
        >
          {profile.photo ? (
            <Image
              src={profile.photo}
              alt={name}
              fill
              priority
              sizes="(min-width: 1024px) 480px, 384px"
              unoptimized={!profile.photo.startsWith("/")}
              className={cn("object-cover object-[50%_25%]", remembered && "sepia-30")}
            />
          ) : (
            <span aria-hidden="true" className="font-display text-6xl text-forest">
              {profile.firstName[0]}
              {profile.lastName[0]}
            </span>
          )}
        </span>

        <div className="grid justify-items-center gap-4 text-center sm:justify-items-start sm:text-left">
          <h1 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] leading-[1.05] font-light text-ink">{name}</h1>
          <p className="text-lg text-walnut lining-nums">
            <Dates profile={profile} />
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:justify-start">
            <span className="text-lg text-ink-soft">{profile.relationship}</span>
            <StatusBadge status={profile.status} />
          </p>
          <Actions profile={profile} onEdit={() => opens("edit")} onInvite={() => opens("invite")} />
        </div>
      </header>

      {remembered && (
        <aside className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-xl bg-linen/70 px-6 py-5 ring-1 ring-gold/25">
          <p className="font-display text-2xl text-pretty text-ink">
            Do you remember something about {profile.firstName}?
          </p>
          <ButtonLink href={`/memories/new?with=${profile.id}`} variant="gold" icon={<Plus aria-hidden="true" />}>
            Add a memory
          </ButtonLink>
        </aside>
      )}

      <div className="mt-14 grid gap-14">
        {(profile.story || profile.hobbies.length > 0) && (
          <section aria-labelledby="about">
            <h2 id="about" className="text-[1.75rem] text-ink">
              About {profile.firstName}
            </h2>
            {profile.story && (
              <p className="mt-4 max-w-read font-display text-[1.375rem] leading-[1.55] text-pretty text-ink">
                {profile.story}
              </p>
            )}
            {profile.hobbies.length > 0 && (
              <ul aria-label="Hobbies and interests" className="mt-5 flex flex-wrap gap-2">
                {profile.hobbies.map((hobby) => (
                  <li key={hobby} className="rounded-full bg-sage-light px-3.5 py-1 text-forest">
                    {hobby}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {ties.length > 0 && (
          <section aria-labelledby="family">
            <h2 id="family" className="text-[1.75rem] text-ink">
              Family
            </h2>
            <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-3">
              {ties.map(({ person, words }) => (
                <li key={person.id}>
                  <Link
                    href={`/members/${person.id}`}
                    className="inline-flex min-h-tap items-center gap-3 rounded-full py-1 pr-5 pl-1 transition-colors hover:bg-linen"
                  >
                    <Avatar name={fullName(person)} photo={person.photo} size="md" decorative />
                    <span className="grid text-left leading-tight">
                      <span className="text-lg text-ink">{person.firstName}</span>
                      <span className="text-sm text-ink-soft">{words}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Memories profile={profile} memories={memories} />
      </div>

      {open === "edit" && <EditProfileDialog key={round} profile={profile} open onClose={() => setOpen(null)} />}
      {kept && !remembered && (
        <InviteDialog
          key={`invite-${round}`}
          open={open === "invite"}
          onClose={() => setOpen((now) => (now === "invite" ? null : now))}
          start={{ name, relationship: profile.kind }}
        />
      )}
    </article>
  );
}

/** "Born 6 May 1982 in Lyon", or "11 February 1946 – 3 September 2026 · Lyon". */
function Dates({ profile }: { profile: Profile }) {
  const { birthDate, deathDate, birthPlace } = profile;
  if (profile.status === "remembered") {
    const span = [birthDate && formatDate(birthDate), deathDate && formatDate(deathDate)];
    return (
      <>
        {span[0] || "?"} – {span[1] || "?"}
        {birthPlace && <> · {birthPlace}</>}
      </>
    );
  }
  if (!birthDate && !birthPlace) return null;
  return (
    <>
      Born{birthDate && <> {formatDate(birthDate)}</>}
      {birthPlace && <> in {birthPlace}</>}
    </>
  );
}

/** One or two buttons, by kind: the member's own profile, one kept by the family, or none for another member. */
function Actions({ profile, onEdit, onInvite }: { profile: Profile; onEdit: () => void; onInvite: () => void }) {
  if (profile.you) {
    return (
      <ButtonLink href="/settings#my-profile" variant="outline" icon={<PencilLine aria-hidden="true" />}>
        Edit profile
      </ButtonLink>
    );
  }
  if (profile.status === "member") return null;
  const sixteen = sixteenOn(profile.birthDate);
  const tooYoung = profile.status === "profile" && sixteen !== null && sixteen > todayHere();
  return (
    <div className="grid justify-items-center gap-3 sm:justify-items-start">
      <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start">
        <Button variant="outline" icon={<PencilLine aria-hidden="true" />} onClick={onEdit}>
          Edit profile
        </Button>
        {profile.status === "profile" && !tooYoung && (
          <Button icon={<Mail aria-hidden="true" />} onClick={onInvite}>
            Invite to take over this profile
          </Button>
        )}
      </div>
      {tooYoung && sixteen && (
        <p className="text-ink-soft">
          {profile.firstName} can take over this profile from <span className="lining-nums">{formatDate(sixteen)}</span>
          , at 16.
        </p>
      )}
    </div>
  );
}

/** How many of their memories the profile shows; the Timeline, narrowed to them, has the rest. */
const SHOWN = 6;

/** The memories they are in, the latest first, year by year. All of them are on the Timeline, narrowed to them. */
function Memories({ profile, memories }: { profile: Profile; memories: Memory[] }) {
  const latest = memories.slice(-SHOWN).reverse();
  const years = Map.groupBy(latest, yearOfMemory);
  return (
    <section aria-labelledby="memories">
      <h2 id="memories" className="text-[1.75rem] text-ink">
        {profile.firstName}’s memories
      </h2>
      {memories.length === 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border-2 border-dashed border-line px-6 py-8">
          <Feather aria-hidden="true" className="size-7 text-gold" strokeWidth={1.5} />
          <p className="flex-1 text-lg text-ink-soft">No memories with {profile.firstName} yet.</p>
          <ButtonLink href={`/memories/new?with=${profile.id}`} variant="outline" icon={<Plus aria-hidden="true" />}>
            Add a memory
          </ButtonLink>
        </div>
      ) : (
        <ol className="mt-6 grid gap-10">
          {[...years].map(([year, those]) => (
            <li key={year} className="grid gap-5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-8">
              <h3 className="font-display text-3xl text-walnut lining-nums sm:pt-1">{year}</h3>
              <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {those.map((memory) => (
                  <li key={memory.id}>
                    <MemoryCard memory={memory} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
      {memories.length > 0 && (
        <Link
          href={`/timeline?person=${profile.id}`}
          className="mt-8 inline-flex min-h-tap items-center gap-2 font-medium text-forest underline decoration-gold underline-offset-6 hover:decoration-forest sm:ml-[7.5rem] [&_svg]:size-5"
        >
          {memories.length > SHOWN
            ? `See all of ${profile.firstName}’s memories on the Timeline`
            : "See them on the Timeline"}
          <ArrowRight aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}
