"use client";

import { LockKeyhole, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { formatDay } from "@/components/ui";
import { cn } from "@/lib/cn";
import { Lead, Question } from "./onboarding-parts";
import type { Memory, Profile } from "./onboarding-service";
import { PhotoPicker } from "./photo-picker";
import { AboutFields, FamilyNameField, NameFields, StoryFields, type Family, type Problems } from "./fields";

/*
 * Onboarding asks each step on one screen, with the card it makes beside the questions.
 * What is typed appears on the card at once, and its photo is chosen on the card itself.
 */

export type TogetherScreen = "family" | "you" | "memory";

interface TogetherProps {
  screen: TogetherScreen;
  family: Family;
  onFamily: (family: Family) => void;
  profile: Profile;
  onProfile: (profile: Profile) => void;
  memory: Memory;
  onMemory: (memory: Memory) => void;
  problems: Problems;
  announce: boolean;
  /** "Bennett", as said in a sentence */
  familyName: string;
  /** Back, Skip for now and Continue, under the questions */
  actions: ReactNode;
}

export function Together(props: TogetherProps) {
  const { screen, family, onFamily, profile, onProfile, memory, onMemory, problems, announce, familyName, actions } =
    props;

  if (screen === "family") {
    return (
      <Layout
        question={<Question announce={announce}>Your family story starts here</Question>}
        lead="Give your family space a name, and a photo everyone will know."
        card={<FamilyCard family={family} onFamily={onFamily} startedBy={profile.firstName} />}
        actions={actions}
      >
        <FamilyNameField value={family} onChange={onFamily} problems={problems} />
      </Layout>
    );
  }

  if (screen === "you") {
    return (
      <Layout
        question={<Question announce={announce}>Let the family see you</Question>}
        lead="Your photo and your name are enough. The rest only if you like."
        card={<ProfileCard profile={profile} onProfile={onProfile} problem={problems.photo} />}
        actions={actions}
      >
        <NameFields value={profile} onChange={onProfile} problems={problems} />
        <AboutFields value={profile} onChange={onProfile} />
      </Layout>
    );
  }

  return (
    <Layout
      question={<Question announce={announce}>Add your first memory</Question>}
      lead="One photo is enough to begin. An old one is perfect."
      card={<MemoryCard memory={memory} onMemory={onMemory} problem={problems.photo} />}
      cardSize="max-w-[16rem] sm:max-w-[18rem]"
      actions={actions}
    >
      <StoryFields value={memory} onChange={onMemory} problems={problems} familyName={familyName} />
    </Layout>
  );
}

/**
 * The questions on the left with the buttons right under them, and the card they make on the right.
 * On a phone the card comes right after the question, so the photo is chosen before the words.
 * The last row takes what is left, so a tall card never pulls the questions apart.
 */
function Layout({
  question,
  lead,
  card,
  cardSize = "max-w-[22rem]",
  actions,
  children,
}: {
  question: ReactNode;
  lead: string;
  card: ReactNode;
  /** A photo that stands upright needs less width, or it fills a phone's screen. */
  cardSize?: string;
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-16">
      <div className="lg:col-start-1 lg:row-start-1">
        {question}
        <Lead>{lead}</Lead>
      </div>
      <div
        className={cn(
          "mx-auto w-full self-start lg:sticky lg:top-6 lg:col-start-2 lg:row-span-4 lg:row-start-1",
          cardSize,
        )}
      >
        {card}
      </div>
      <div className="grid content-start gap-6 lg:col-start-1">{children}</div>
      <div className="lg:col-start-1">{actions}</div>
    </div>
  );
}

/** Soft bars where words will appear, so an empty card still shows what it is waiting for. */
function Waiting({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn("block rounded-full bg-linen", className)} />;
}

function FamilyCard({
  family,
  onFamily,
  startedBy,
}: {
  family: Family;
  onFamily: (family: Family) => void;
  startedBy: string;
}) {
  return (
    <div className="rounded-2xl bg-paper p-3 shadow-lifted ring-1 ring-line">
      <PhotoPicker
        shape="wide"
        frame="aspect-[16/10] w-full rounded-xl"
        label="Choose a cover photo (optional)"
        photo={family.cover}
        onPick={(cover) => onFamily({ ...family, cover })}
      />
      <div className="px-3 pt-4 pb-2" aria-hidden="true">
        <p className="font-display text-2xl leading-tight text-balance break-words text-forest">
          {family.name.trim() || "Your family"}
        </p>
        <p className="mt-1 text-ink-soft">Started by {startedBy}</p>
      </div>
    </div>
  );
}

function ProfileCard({
  profile,
  onProfile,
  problem,
}: {
  profile: Profile;
  onProfile: (profile: Profile) => void;
  problem?: string;
}) {
  const name = `${profile.firstName} ${profile.lastName}`.trim();
  const born = [profile.born && formatDay(profile.born), profile.birthPlace.trim()].filter(Boolean).join(" in ");
  const interests = profile.interests
    .split(",")
    .map((interest) => interest.trim())
    .filter(Boolean)
    .slice(0, 6);
  return (
    <div className="rounded-2xl bg-paper px-6 pt-7 pb-8 text-center shadow-lifted ring-1 ring-line">
      <PhotoPicker
        shape="round"
        frame="mx-auto size-36 rounded-full"
        label="Add your photo"
        photo={profile.photo}
        error={problem}
        onPick={(photo) => onProfile({ ...profile, photo })}
      />
      <div aria-hidden="true" className="mt-4 grid justify-items-center gap-2">
        {name ? (
          <p className="font-display text-2xl leading-tight break-words text-forest">{name}</p>
        ) : (
          <UserRound className="size-8 text-line-strong" />
        )}
        {born ? <p className="text-ink-soft">Born {born}</p> : <Waiting className="mt-1 h-3 w-44" />}
        {profile.story.trim() ? (
          <p className="mt-2 line-clamp-4 font-hand text-xl leading-snug text-pretty break-words text-ink">
            {profile.story.trim()}
          </p>
        ) : (
          <span className="mt-3 grid w-full justify-items-center gap-2">
            <Waiting className="h-3 w-full max-w-64" />
            <Waiting className="h-3 w-full max-w-48" />
          </span>
        )}
        <span className="mt-3 flex flex-wrap justify-center gap-2">
          {interests.length > 0
            ? interests.map((interest) => (
                <span
                  key={interest}
                  className="max-w-full truncate rounded-full bg-sage-light px-3 py-1 text-sm text-forest"
                >
                  {interest}
                </span>
              ))
            : ["w-16", "w-20", "w-14"].map((width) => <Waiting key={width} className={cn("h-7", width)} />)}
        </span>
      </div>
    </div>
  );
}

function MemoryCard({
  memory,
  onMemory,
  problem,
}: {
  memory: Memory;
  onMemory: (memory: Memory) => void;
  problem?: string;
}) {
  const when = memory.day ? formatDay(memory.day) : /^\d{4}$/.test(memory.year) ? memory.year : "";
  const onlyMe = memory.privacy === "me";
  return (
    <div className="rotate-[-1.5deg] rounded-md bg-paper p-3 pb-5 shadow-over ring-1 ring-line">
      <PhotoPicker
        shape="tall"
        frame="aspect-[4/5] w-full rounded-sm"
        label="Choose a photo"
        photo={memory.photo}
        error={problem}
        onPick={(photo) => onMemory({ ...memory, photo })}
      />
      <div aria-hidden="true" className="grid gap-2 px-2 pt-4">
        {memory.title.trim() ? (
          <p className="font-display text-2xl leading-tight break-words text-ink">{memory.title.trim()}</p>
        ) : (
          <Waiting className="h-4 w-3/4" />
        )}
        {when ? <p className="text-ink-soft lining-nums">{when}</p> : <Waiting className="h-3 w-20" />}
        {memory.story.trim() && (
          <p className="line-clamp-3 font-hand text-lg leading-snug break-words text-ink">{memory.story.trim()}</p>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
          {onlyMe ? <UserRound className="size-4" /> : <LockKeyhole className="size-4" />}
          {onlyMe ? "Only me" : "Family only"}
        </p>
      </div>
    </div>
  );
}
