"use client";

import { Mail, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, boxHover, Button, Pager, smallPill, Tabs, usePageInAddress, useToast } from "@/components/ui";
import { trustedBy } from "@/data/mock-activity";
import { currentPersonId } from "@/data/mock-family";
import type { Invitation } from "@/data/mock-members";
import { cn } from "@/lib/cn";
import { useShowEmpty } from "@/features/app-shell/show-empty";
import { LetUsKnow } from "@/features/profile/let-us-know";
import { formatShortDate } from "@/lib/dates";
import { AddRelativeDialog, type ProfileStart } from "./add-relative-dialog";
import { InviteDialog } from "./invite-dialog";
import { MemberCard } from "./member-card";
import { canInvite, isFounder, relationshipLabel, relativesOf, todayHere, type Relative } from "./members-data";
import { cancelInvite, resendInvite, useFamilyLook, useInvitations, useMembersStore } from "./members-store";
import { aMoment } from "@/lib/a-moment";

type Open = "invite" | "profile" | null;

/** One person in the Invited and Trust you lists, on a box of their own. */
const personBox = cn(
  boxHover,
  "group flex flex-wrap items-center rounded-sm bg-paper px-4 shadow-soft ring-1 ring-line sm:px-6",
);

/**
 * Everyone in the family, as portraits on a wall, and in tabs beside them the invitations still waiting for an answer
 * and, for a trusted contact, the members who chose them.
 * Every member can add a profile; inviting can be kept to the Founder, who alone removes people and changes the family.
 */
export function MembersPage() {
  const { added, removed, edits } = useMembersStore();
  const empty = useShowEmpty();
  const waiting = useInvitations();
  const invites = empty ? [] : waiting;
  const { name: familyName } = useFamilyLook();
  const [open, setOpen] = useState<Open>(null);
  const [profileStart, setProfileStart] = useState<ProfileStart>();
  // A fresh Add a relative form each time it opens, started from the Invite form when it comes from there.
  const [round, setRound] = useState(0);
  // A dialog that closes as another opens in its place leaves the new one open.
  const shut = (which: Open) => setOpen((now) => (now === which ? null : now));
  const everyone = relativesOf(added, removed, edits);
  const relatives = empty ? everyone.filter((person) => person.id === currentPersonId) : everyone;
  const chose = relatives.filter((person) => person.status === "member" && trustedBy.includes(person.id));
  const founder = isFounder(currentPersonId);
  const alone = relatives.length === 1;
  // Twelve at a time: three rows of four.
  const { shown: onPage, pager } = usePageInAddress(relatives, 12);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 lg:px-14 lg:pt-14">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <h1 className="font-display text-4xl leading-tight font-light text-forest sm:text-[2.75rem]">Family members</h1>
        {/* Side by side on a phone; under each other, each on one line, when bigger words need the room. */}
        <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10.75rem,1fr))] gap-2.5 whitespace-nowrap sm:ml-auto sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            variant="outline"
            icon={<UserRoundPlus aria-hidden="true" />}
            onClick={() => {
              setProfileStart(undefined);
              setRound((now) => now + 1);
              setOpen("profile");
            }}
            className="max-sm:px-3"
          >
            Add a relative
          </Button>
          {canInvite(currentPersonId) && (
            <Button icon={<Mail aria-hidden="true" />} onClick={() => setOpen("invite")} className="max-sm:px-3">
              Invite
            </Button>
          )}
        </div>
      </div>

      <Tabs
        label="Who to show"
        className="mt-8"
        even
        tabs={[
          {
            id: "family",
            label: "Family",
            content: (
              <>
                {alone && (
                  <div className="mb-6 grid justify-items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-8 text-center">
                    <p className="font-display text-xl text-pretty text-ink">{familyName} begins with you</p>
                    <p className="max-w-[30em] text-pretty text-ink-soft">
                      Invite the people you share your memories with, or add a profile for someone who isn’t here to
                      join.
                    </p>
                  </div>
                )}
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
                  {onPage.map((person) => (
                    <MemberCard key={person.id} person={person} founderView={founder} />
                  ))}
                </ul>
                <div className="mt-8">
                  <Pager {...pager} bare />
                </div>
              </>
            ),
          },
          {
            id: "invited",
            label: "Invited",
            content:
              invites.length > 0 ? (
                <ul className="grid gap-3">
                  {invites.map((invite) => (
                    <WaitingRow key={invite.id} invite={invite} />
                  ))}
                </ul>
              ) : (
                <p className="rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-8 text-center text-pretty text-ink-soft">
                  No one is waiting to join. When you invite someone, you’ll see them here until they say yes.
                </p>
              ),
          },
          // Only for those someone chose.
          ...(chose.length > 0 ? [{ id: "trusted", label: "Trust you", content: <ChoseYou people={chose} /> }] : []),
        ]}
      />

      <InviteDialog
        open={open === "invite"}
        onClose={() => shut("invite")}
        onProfileInstead={(start) => {
          setProfileStart(start);
          setRound((now) => now + 1);
          setOpen("profile");
        }}
      />
      <AddRelativeDialog
        key={round}
        open={open === "profile"}
        start={profileStart}
        people={everyone.map(({ id, firstName, lastName, generation }) => ({
          id,
          name: `${firstName} ${lastName}`,
          generation,
        }))}
        onClose={() => shut("profile")}
      />
    </div>
  );
}

/** The members who chose the one signed in as their trusted contact, each with the way to let us know. */
function ChoseYou({ people }: { people: Relative[] }) {
  return (
    <>
      <p className="mb-5 max-w-[40em] text-lg text-pretty text-ink">
        {people.length === 1 ? "This person" : "These people"} chose you as their trusted contact. If{" "}
        {people.length === 1 ? "they pass" : "one of them passes"} away, you are the one to let us know.
      </p>
      <ul className="grid gap-3">
        {people.map((person) => (
          <li key={person.id} className={cn(personBox, "relative gap-x-4 gap-y-3 py-4")}>
            {/* The link reaches over the whole box, under the button. */}
            <Link
              href={`/members/${person.id}?from=members`}
              className="flex min-w-0 flex-1 items-center gap-4 after:absolute after:inset-0 after:rounded-sm focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-forest max-sm:basis-full"
            >
              <Avatar name={`${person.firstName} ${person.lastName}`} photo={person.photo} size="md" decorative />
              <span className="grid min-w-0 leading-tight">
                <span className="truncate font-display text-xl text-ink group-hover:text-forest">
                  {person.firstName} {person.lastName}
                </span>
                <span className="truncate text-ink-soft">{person.relationship}</span>
              </span>
            </Link>
            <div className="relative max-sm:w-full">
              <LetUsKnow id={person.id} firstName={person.firstName} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/** An invitation sent and not yet answered, with a way to send it again or take it back. */
function WaitingRow({ invite }: { invite: Invitation }) {
  const [sending, setSending] = useState(false);
  const toast = useToast();
  const first = invite.name.split(" ")[0];

  async function resend() {
    setSending(true);
    await aMoment();
    resendInvite(invite.id, todayHere());
    setSending(false);
    toast({ tone: "success", message: `The invitation was sent to ${first} again.` });
  }

  function cancel() {
    const undo = cancelInvite(invite.id);
    toast({ tone: "info", message: `${first}’s invitation was cancelled.`, action: { label: "Undo", onClick: undo } });
  }

  return (
    <li className={cn(personBox, "gap-x-3 gap-y-2 py-3")}>
      {/* One line on a computer; on a phone the buttons go under the name. */}
      <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 max-sm:basis-full">
        <span className="font-display text-lg text-ink group-hover:text-forest">{invite.name}</span>
        <span className="text-sm text-ink-soft">
          {relationshipLabel(invite.relationship)} · sent{" "}
          <span className="lining-nums">{formatShortDate(invite.sentOn)}</span>
        </span>
      </p>
      <button type="button" onClick={resend} disabled={sending} className={smallPill}>
        {sending ? "Sending…" : "Resend"}
        <span className="sr-only"> the invitation to {invite.name}</span>
      </button>
      <button type="button" onClick={cancel} className={smallPill}>
        Cancel
        <span className="sr-only"> the invitation to {invite.name}</span>
      </button>
    </li>
  );
}
