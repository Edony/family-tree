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
import { formatDate, formatWhen } from "@/lib/dates";
import { BackLink, GoBack } from "@/features/app-shell/back-link";
import { useFamilyLook } from "@/features/members/members-store";
import { InviteDialog } from "@/features/members/invite-dialog";
import { StatusBadge } from "@/features/members/member-card";
import { canEditProfile, MEMBERS, todayHere } from "@/features/members/members-data";
import { trustedBy } from "@/data/mock-activity";
import { MemoryCard, OLD, privacyBadge } from "@/features/timeline/memory-card";
import { memoryKinds } from "@/lib/memory-kinds";
import { memoriesOf } from "@/features/timeline/timeline-data";
import { familyOf, sixteenOn, useProfile, type Profile } from "./profile-data";
import { EditProfileDialog } from "./profile-form";
import { TrustedNote } from "./let-us-know";
import { AskSomeone, useAskable } from "@/features/dashboard/ask-someone";

/** Added to a link from Family members, so the profile can lead back there. */
export const FROM_MEMBERS = "from=members";

function Back() {
  const from = useSearchParams().get("from");
  return from === "members" ? <BackLink href={MEMBERS}>Family members</BackLink> : <GoBack />;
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
  // The edit form is there from its first opening until it is saved or cancelled.
  const [editing, setEditing] = useState(false);
  const remembered = profile.status === "remembered";
  const askable = useAskable().find((person) => person.id === profile.id);
  const kept = profile.status !== "member";
  const memories = profile.added ? [] : memoriesOf(getPerson(profile.id) ?? null);
  const ties = profile.added ? [] : familyOf(profile.id);
  const name = `${profile.firstName} ${profile.lastName}`;
  const { cover } = useFamilyLook();
  const edit = () => {
    setEditing(true);
    setOpen("edit");
  };

  return (
    <article className="mx-auto grid w-full max-w-7xl gap-8 px-5 pt-6 pb-16 sm:px-8 lg:gap-10 lg:px-12">
      <Suspense fallback={null}>
        <Back />
      </Suspense>

      {/* The family's cover across the top, their portrait over its edge, and who they are beside it. */}
      <header className="@container overflow-hidden rounded-2xl bg-paper shadow-soft ring-1 ring-line">
        <div className="relative h-32 bg-forest-deep sm:h-44">
          <Image
            src={cover}
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 1200px, 100vw"
            unoptimized={!cover.startsWith("/")}
            className={cn("object-cover opacity-80", remembered && "grayscale-[0.6] sepia-30")}
          />
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-forest-deep/50 to-transparent" />
        </div>
        {/* Narrow: one column. Wider: the buttons go under the name. Wide: they sit on the right. */}
        <div className="grid justify-items-center gap-5 px-5 pb-7 text-center sm:grid-cols-[auto_minmax(0,1fr)] sm:justify-items-start sm:gap-x-8 sm:px-10 sm:text-left @5xl:grid-cols-[auto_minmax(0,1fr)_auto] @5xl:items-end">
          <span
            className={cn(
              "relative -mt-20 grid h-44 w-34 shrink-0 place-items-center overflow-hidden rounded-portrait bg-sage-light shadow-lifted ring-4 ring-paper sm:row-span-2 sm:-mt-24 sm:h-52 sm:w-40 @5xl:row-span-1",
              remembered && "ring-gold/60",
            )}
          >
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt={name}
                fill
                priority
                sizes="320px"
                unoptimized={!profile.photo.startsWith("/")}
                className={cn("object-cover object-[50%_25%]", remembered && "sepia-30")}
              />
            ) : (
              <span aria-hidden="true" className="font-display text-5xl text-forest">
                {profile.firstName[0]}
                {profile.lastName[0]}
              </span>
            )}
          </span>
          <div className="grid min-w-0 justify-items-center gap-2 sm:self-end sm:justify-items-start sm:pt-4 @5xl:pt-0 @5xl:pb-1">
            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.25rem)] leading-[1.05] font-light wrap-anywhere text-ink">
              {name}
            </h1>
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-ink-soft sm:justify-start">
              <span className="text-lg">{profile.relationship}</span>
              <StatusBadge status={profile.status} />
            </p>
          </div>
          <div className="empty:hidden sm:col-start-2 @5xl:col-start-3 @5xl:pb-1">
            <Actions profile={profile} onEdit={edit} onInvite={() => setOpen("invite")} />
          </div>
        </div>
      </header>

      {!remembered && trustedBy.includes(profile.id) && <TrustedNote id={profile.id} firstName={profile.firstName} />}

      {/* Their story and their memories on the left; the facts and their people in a card beside them. */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12">
        <div className="grid min-w-0 gap-12 wrap-anywhere">
          {profile.story ? (
            <section aria-labelledby="about">
              <h2 id="about" className="text-[1.75rem] text-ink">
                About {profile.firstName}
              </h2>
              <p className="mt-4 max-w-read font-display text-[1.375rem] leading-[1.55] text-pretty text-ink">
                {profile.story}
              </p>
            </section>
          ) : null}
          <Memories profile={profile} memories={memories} />
        </div>

        <aside className="grid gap-6 rounded-2xl bg-paper p-6 shadow-soft ring-1 ring-line lg:sticky lg:top-8">
          <Facts profile={profile} />
          {profile.hobbies.length > 0 && (
            <div className="grid gap-3 border-t border-line pt-5">
              <h2 className="text-sm font-medium text-ink-soft">Loves</h2>
              <ul aria-label="Hobbies and interests" className="flex flex-wrap gap-2 wrap-anywhere">
                {profile.hobbies.map((hobby) => (
                  <li key={hobby} className="rounded-2xl bg-sage-light px-3 py-0.5 text-sm text-forest">
                    {hobby}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {ties.length > 0 && (
            <div className="grid gap-2 border-t border-line pt-5">
              <h2 className="text-sm font-medium text-ink-soft">Family</h2>
              <ul className="-mx-2 grid">
                {ties.map(({ person, words }) => (
                  <li key={person.id}>
                    <Link
                      href={`/members/${person.id}`}
                      className="flex min-h-tap items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-linen"
                    >
                      <Avatar name={fullName(person)} photo={person.photo} size="sm" decorative />
                      <span className="min-w-0 flex-1 truncate text-ink">{person.firstName}</span>
                      <span className="text-sm text-ink-soft">{words}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* With no memories yet, the button sits in the empty list instead. */}
          {!profile.you && memories.length > 0 && (
            <ButtonLink
              href={`/memories/new?with=${profile.id}`}
              variant={remembered ? "gold" : "outline"}
              icon={<Plus aria-hidden="true" />}
              className="w-full"
            >
              {remembered ? `Remember ${profile.firstName}` : "Add a memory"}
            </ButtonLink>
          )}
          {askable && <AskSomeone to={askable} className="w-full max-sm:gap-1.5 max-sm:px-1" />}
        </aside>
      </div>

      {editing && (
        <EditProfileDialog
          profile={profile}
          open={open === "edit"}
          onClose={() => setOpen(null)}
          onDone={() => {
            setOpen(null);
            setEditing(false);
          }}
        />
      )}
      {kept && !remembered && (
        <InviteDialog
          open={open === "invite"}
          onClose={() => setOpen((now) => (now === "invite" ? null : now))}
          start={{ name, relationship: profile.kind }}
        />
      )}
    </article>
  );
}

/** Born, from where, and passed away: one short line each. */
function Facts({ profile }: { profile: Profile }) {
  const { birthDate, deathDate, birthPlace } = profile;
  const rows = [
    birthDate && ["Born", formatDate(birthDate)],
    birthPlace && ["From", birthPlace],
    deathDate && ["Passed away", formatDate(deathDate)],
  ].filter((row): row is string[] => !!row);
  if (!rows.length) return <p className="text-ink-soft">No dates written yet.</p>;
  return (
    <dl className="grid gap-3">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-ink-soft">{label}</dt>
          <dd className="text-right wrap-anywhere text-ink lining-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One or two buttons, by kind: the member's own profile, one kept by the family, or none for another member. */
function Actions({ profile, onEdit, onInvite }: { profile: Profile; onEdit: () => void; onInvite: () => void }) {
  if (profile.you) {
    return (
      <ButtonLink href="/settings?show=my-profile" variant="outline" icon={<PencilLine aria-hidden="true" />}>
        Edit profile
      </ButtonLink>
    );
  }
  if (profile.status === "member") return null;
  const sixteen = sixteenOn(profile.birthDate);
  const tooYoung = profile.status === "profile" && sixteen !== null && sixteen > todayHere();
  const editable = canEditProfile(profile);
  const invitable = profile.status === "profile" && !tooYoung;
  // The note about turning 16 belongs beside the buttons; with none to show, there is nothing here.
  if (!editable && !invitable) return null;
  return (
    <div className="grid justify-items-center gap-3 sm:justify-items-start @5xl:justify-items-end">
      <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start @5xl:justify-end">
        {editable && (
          <Button variant="outline" icon={<PencilLine aria-hidden="true" />} onClick={onEdit}>
            Edit profile
          </Button>
        )}
        {invitable && (
          <Button icon={<Mail aria-hidden="true" />} onClick={onInvite}>
            Invite to take over this profile
          </Button>
        )}
      </div>
      {tooYoung && sixteen && (
        <p className="text-ink-soft @5xl:text-right">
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
  return (
    <section aria-labelledby="memories">
      <h2 id="memories" className="text-[1.75rem] text-ink">
        {profile.firstName}’s memories
      </h2>
      {memories.length === 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-xl border-2 border-dashed border-line px-6 py-6">
          <Feather aria-hidden="true" className="size-6 text-gold" strokeWidth={1.5} />
          <p className="flex-1 text-ink-soft">No memories with {profile.firstName} yet.</p>
          <ButtonLink href={`/memories/new?with=${profile.id}`} variant="outline" icon={<Plus aria-hidden="true" />}>
            Add a memory
          </ButtonLink>
        </div>
      ) : (
        <>
          {/* On a phone, a short row each, so all of them fit on about one screen; larger, as prints, from a tablet up. */}
          <ul className="mt-4 divide-y divide-line border-y border-line sm:hidden">
            {latest.map((memory) => (
              <li key={memory.id}>
                <MemoryRow memory={memory} />
              </li>
            ))}
          </ul>
          <ul className="mt-6 grid gap-6 max-sm:hidden sm:grid-cols-2 xl:grid-cols-3">
            {latest.map((memory) => (
              <li key={memory.id}>
                <MemoryCard memory={memory} />
              </li>
            ))}
          </ul>
        </>
      )}
      {memories.length > 0 && (
        <Link
          href={`/timeline?person=${profile.id}`}
          className="mt-8 inline-flex min-h-tap items-center gap-2 font-medium text-forest underline decoration-gold underline-offset-6 hover:decoration-forest [&_svg]:size-5"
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

/** One memory on a phone: its photo small, or the mark of its kind, then the title, the date and who can see it. */
function MemoryRow({ memory }: { memory: Memory }) {
  const kind = memoryKinds[memory.kind];
  const privacy = privacyBadge(memory);
  const photo = memory.photo;
  return (
    <Link href={`/memories/${memory.id}`} className="group flex items-center gap-4 py-4">
      <span
        className={cn(
          "relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg ring-1 ring-gold/25",
          memory.voice && !photo ? "bg-forest text-on-forest" : "bg-ivory text-walnut",
        )}
      >
        {photo ? (
          <Image
            src={photo.src}
            alt=""
            fill
            sizes="80px"
            className={cn(
              "object-cover",
              photo.height > photo.width && "object-[50%_25%]",
              Number(memory.eventDate.slice(0, 4)) < OLD && "contrast-95 sepia-35",
            )}
          />
        ) : (
          <kind.Icon aria-hidden="true" className="size-7" strokeWidth={1.5} />
        )}
      </span>
      <span className="grid min-w-0 flex-1 gap-1">
        <span className="line-clamp-2 font-display text-xl leading-tight text-ink italic group-hover:text-forest">
          {memory.title}
        </span>
        <span className="text-ink-soft lining-nums">
          {memory.kind !== "photo" && `${kind.label} · `}
          {formatWhen(memory.eventDate, memory.dateKnown)}
        </span>
        {privacy && (
          <span className="inline-flex items-center gap-1.5 justify-self-start rounded-full bg-linen px-2.5 py-0.5 text-sm font-medium text-walnut">
            {privacy.Icon && <privacy.Icon aria-hidden="true" className="size-4" strokeWidth={2} />}
            {privacy.words}
          </span>
        )}
      </span>
    </Link>
  );
}
