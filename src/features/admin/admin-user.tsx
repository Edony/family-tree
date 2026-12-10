"use client";

import { Ban, ChevronRight, Crown, KeyRound, LogOut, PencilLine, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { Avatar, Badge, Checkbox, TextArea, TextInput } from "@/components/ui";
import { contentReports, userDetails, type Activity } from "@/data/mock-admin";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { BackLink } from "@/features/app-shell/back-link";
import { ActionsMenu, type Action } from "./actions-menu";
import { ActivityRow } from "./admin-activity";
import { ADMIN, REQUESTS } from "./admin-shell";
import { BarList } from "./charts";
import { RevealBadge } from "./reveal-status";
import {
  daysAgoWords,
  deleteUser,
  editUser,
  liftSuspension,
  makeFounder,
  nameOf,
  removeFromFamily,
  sendReset,
  suspend,
  useActivity,
  useAdmin,
  useDecisions,
  useReveals,
  type Family,
  type User,
} from "./admin-store";
import { USERS, UserStatusBadge } from "./admin-users";
import { AskDialog } from "./ask-dialog";

type Asking = "edit" | "suspend" | "lift" | "reset" | "founder" | "remove" | "delete";

const link = "text-forest underline decoration-gold underline-offset-4 hover:decoration-forest";

/** One person with an account: who they are, where they belong, and what the team can do about it. */
export function AdminUser({ id }: { id: string }) {
  const { users, familyOf } = useAdmin();
  const user = users.find((one) => one.id === id);
  const { suspended } = useDecisions();

  if (!user) {
    return (
      <>
        <BackLink href={USERS}>Users</BackLink>
        <h1 className="mt-4 text-4xl font-light text-forest">There is no such account</h1>
        <p className="mt-3 text-lg text-ink-soft">It may have been deleted.</p>
      </>
    );
  }

  const name = nameOf(user);
  const family = familyOf(user.family);
  const founder = family?.founder === user.id;
  const details = userDetails[user.id];

  const facts = [
    {
      term: "Family",
      detail: family ? (
        <Link href={`${ADMIN}/families/${family.id}`} className={link}>
          {family.name}
        </Link>
      ) : (
        <span className="text-ink-soft">None</span>
      ),
    },
    { term: "Role", detail: !family ? "—" : founder ? "Founder" : "Member" },
    { term: "Joined", detail: <span className="lining-nums">{formatShortDate(user.joinedOn)}</span> },
    { term: "Last active", detail: daysAgoWords(user.lastSeen) },
    { term: "Memories added", detail: user.memories },
    { term: "Comments", detail: details?.comments ?? 0 },
    { term: "Hearts given", detail: details?.hearts ?? 0 },
    { term: "Storage used", detail: `${(details?.storage ?? 0).toLocaleString("en-GB")} GB` },
  ];

  return (
    <>
      <BackLink href={USERS}>Users</BackLink>

      <header className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Avatar name={name} photo={user.photo} size="lg" decorative />
        <div className="grid min-w-0 flex-1 basis-72 gap-1">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-light text-forest">{name}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
            {user.email}
            <UserStatusBadge status={user.status} />
          </p>
        </div>
        <UserActions user={user} />
      </header>

      {user.status === "suspended" && (
        <p className="mt-6 rounded-lg bg-danger-soft px-5 py-4 text-ink">
          <span className="font-semibold">Suspended.</span> They can’t log in until the suspension is lifted.
          {suspended[user.id] && <> Reason: {suspended[user.id]}</>}
        </p>
      )}

      <dl className="mt-8 grid gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ term, detail }) => (
          <div key={term} className="bg-paper px-5 py-4">
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd className="mt-0.5 text-lg text-ink lining-nums">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-ink-soft">
        The admin area shows how many memories there are, never what is in them.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <BarList
          title="Who can see their memories"
          aside={`${user.memories} in all`}
          rows={sights.map((sight, at) => ({
            key: sight,
            name: sight,
            value: details?.sight[at] ?? 0,
            words: String(details?.sight[at] ?? 0),
          }))}
        />
        <TrustedContacts user={user} />
        <AboutThem user={user} />
        <Account user={user} />
      </div>

      <History user={user} />
    </>
  );
}

/**
 * What the team can do with a person, and the question each one asks first: all of it under the three dots,
 * on their page and in a row of the Users table.
 * Nothing is done with someone remembered in loving memory.
 */
export function UserActions({ user, inRow = false }: { user: User; inRow?: boolean }) {
  const { familyOf } = useAdmin();
  const [asking, setAsking] = useState<Asking | null>(null);
  const [round, setRound] = useState(0);
  if (user.status === "remembered") return null;

  const name = nameOf(user);
  const family = familyOf(user.family);
  const founder = family?.founder === user.id;
  const ask = (what: Asking) => {
    setRound((now) => now + 1);
    setAsking(what);
  };
  const close = () => setAsking(null);
  const suspended = user.status === "suspended";

  const actions: Action[] = [
    { label: "Edit", Icon: PencilLine, onSelect: () => ask("edit") },
    suspended
      ? { label: "Lift suspension", Icon: Undo2, onSelect: () => ask("lift") }
      : { label: "Suspend", Icon: Ban, onSelect: () => ask("suspend") },
    { label: "Send password reset", Icon: KeyRound, onSelect: () => ask("reset") },
    ...(family && !founder
      ? [
          {
            label: "Make Founder",
            note: `Looks after ${family.name}`,
            Icon: Crown,
            onSelect: () => ask("founder"),
          },
        ]
      : []),
    ...(family
      ? [
          {
            label: "Take out of the family",
            Icon: LogOut,
            onSelect: () => ask("remove"),
            blocked: founder ? "Make someone else the Founder first" : undefined,
          },
        ]
      : []),
    { label: "Delete account", Icon: Trash2, onSelect: () => ask("delete"), danger: true },
  ];

  return (
    <>
      <ActionsMenu inRow={inRow} label={`What to do with ${name}`} actions={actions} />

      {asking === "edit" && <EditDialog key={round} user={user} onClose={close} />}
      {asking === "suspend" && <SuspendDialog key={round} user={user} onClose={close} />}
      {asking === "lift" && (
        <AskDialog
          key={round}
          title={`Lift ${name}’s suspension?`}
          description="They can log in again, and are told by email."
          action="Lift suspension"
          done={`${name} can log in again.`}
          act={() => liftSuspension(user)}
          onClose={close}
        />
      )}
      {asking === "reset" && (
        <AskDialog
          key={round}
          title="Send a password reset link?"
          description={`A link goes to ${user.email}. ${user.firstName} chooses the new password; nobody on the team ever sees it.`}
          action="Send link"
          done={`The link is on its way to ${user.firstName}.`}
          act={() => sendReset(user)}
          onClose={close}
        />
      )}
      {asking === "founder" && family && <FounderDialog key={round} user={user} family={family} onClose={close} />}
      {asking === "remove" && family && (
        <AskDialog
          key={round}
          title={`Take ${name} out of ${family.name}?`}
          description={`Their account stays, but they no longer see the family’s memories. What they shared stays with the family, under their name.`}
          action="Take out"
          danger
          done={`${name} is no longer in ${family.name}.`}
          act={() => removeFromFamily(user, family)}
          onClose={close}
        />
      )}
      {asking === "delete" && (
        <DeleteDialog key={round} user={user} founderOf={founder ? family?.name : undefined} onClose={close} />
      )}
    </>
  );
}

const sights = ["The family", "Only them", "Opens on a date", "After they’re gone"];

/** A box on a person's or a family's page, with its title, and how many are in it when it is a list. */
export function Panel({
  title,
  count,
  children,
  className,
}: {
  title: string;
  count?: number;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cn("grid content-start rounded-xl bg-paper p-5 ring-1 ring-line", className)}
    >
      <h2 id={id} className="font-display text-xl text-ink">
        {title}
        {!!count && <span className="ml-2 font-sans text-base text-ink-soft lining-nums">{count}</span>}
      </h2>
      {children}
    </section>
  );
}

export const empty = "mt-3 text-ink-soft";

/** How many rows a list in a box shows before "Show all" */
const FEW = 4;

/** The rows of a list in a box: the first few, and the rest when asked for. */
export function FewFirst({ rows, none }: { rows: ReactNode[]; none: string }) {
  const [all, setAll] = useState(false);
  if (!rows.length) return <p className={empty}>{none}</p>;
  return (
    <>
      <ul className="-mx-2 mt-3 grid gap-0.5">{all ? rows : rows.slice(0, FEW)}</ul>
      {rows.length > FEW && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll(!all)}
          className="-mx-2 mt-1 min-h-11 justify-self-start rounded-lg px-2 font-medium text-forest transition-colors hover:bg-linen"
        >
          {all ? "Show less" : `Show all ${rows.length}`}
        </button>
      )}
    </>
  );
}
export const item = "list-row flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-linen";

/** Who can let the team know this person has passed away. */
function TrustedContacts({ user }: { user: User }) {
  const { userOf } = useAdmin();
  const trusted = userDetails[user.id]?.trusted ?? [];
  return (
    <Panel title="Trusted contacts">
      {trusted.length ? (
        <ul className="-mx-2 mt-3 grid gap-0.5">
          {trusted.map(({ id, relation }) => {
            const contact = userOf(id);
            return (
              <li key={id}>
                <Link href={`${USERS}/${id}`} className={item}>
                  <Avatar name={nameOf(contact)} photo={contact?.photo} size="sm" decorative />
                  <span className="grid min-w-0 flex-1 leading-snug">
                    <span className="truncate text-ink">{nameOf(contact)}</span>
                    <span className="text-sm text-ink-soft">{relation}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={empty}>None yet. Without one, nobody can let us know they have passed away.</p>
      )}
    </Panel>
  );
}

/** Requests about this person: a Reveal After Passing, and reports on what they shared. */
function AboutThem({ user }: { user: User }) {
  const { userOf, rules } = useAdmin();
  const { reports } = useDecisions();
  const reveal = useReveals().find((request) => request.member === user.id);
  const reported = contentReports.filter((report) => report.author === user.id);
  const outcome = { removed: "Removed", kept: "Kept" };
  const rows = [
    reveal && (
      <li key={reveal.id}>
        <Link href={`${REQUESTS}/${reveal.id}`} className={cn(item, "no-picture")}>
          <span className="grid min-w-0 flex-1 leading-snug">
            <span className="text-ink">Reveal After Passing</span>
            <span className="text-sm text-ink-soft">
              From {nameOf(userOf(reveal.reportedBy))} · {daysAgoWords(reveal.daysAgo).toLowerCase()}
            </span>
          </span>
          {reveal.status === "waiting" ? (
            <Badge className="lining-nums">{`Day ${Math.min(reveal.daysAgo + 1, rules.waitingDays)} of ${rules.waitingDays}`}</Badge>
          ) : (
            <RevealBadge status={reveal.status} />
          )}
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
        </Link>
      </li>
    ),
    ...reported.map((report) => (
      <li key={report.id}>
        <Link href={`${REQUESTS}/${report.id}`} className={cn(item, "no-picture")}>
          <span className="grid min-w-0 flex-1 leading-snug">
            <span className="text-ink">A reported {report.kind}</span>
            <span className="text-sm text-ink-soft">
              {report.reason} · {daysAgoWords(report.daysAgo).toLowerCase()}
            </span>
          </span>
          {reports[report.id] ? <Badge>{outcome[reports[report.id]]}</Badge> : <Badge tone="gold">Open</Badge>}
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
        </Link>
      </li>
    )),
  ].filter(Boolean);

  return (
    <Panel title="Requests" count={rows.length}>
      <FewFirst rows={rows} none="No requests." />
    </Panel>
  );
}

/** How they log in: whether their email is confirmed, and from where they last came in. */
function Account({ user }: { user: User }) {
  const details = userDetails[user.id];
  const rows = [
    {
      term: "Email",
      detail: details?.emailConfirmed ? (
        <Badge tone="sage">Confirmed</Badge>
      ) : (
        <Badge tone="gold">Not confirmed yet</Badge>
      ),
    },
    { term: "Last logged in", detail: daysAgoWords(user.lastSeen) },
    { term: "From", detail: details?.device ?? "—" },
  ];
  return (
    <Panel title="Account">
      <dl className="mt-3 grid divide-y divide-line">
        {rows.map(({ term, detail }) => (
          <div key={term} className="flex min-h-13 items-center justify-between gap-4 py-2">
            <dt className="text-ink-soft">{term}</dt>
            <dd className="text-right text-ink">{detail}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

/** What the team has done with this person, newest first. */
function History({ user }: { user: User }) {
  return <TeamActions entries={useActivity().filter((entry) => entry.about === user.id)} />;
}

/** What the team has done, newest first, in a box of its own across the page. */
export function TeamActions({ entries }: { entries: Activity[] }) {
  return (
    <Panel title="Team actions" count={entries.length} className="mt-6">
      <FewFirst
        rows={entries.map((entry) => (
          <li key={entry.id}>
            <ActivityRow entry={entry} />
          </li>
        ))}
        none="Nothing done yet."
      />
    </Panel>
  );
}

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function EditDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const { users } = useAdmin();
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [problems, setProblems] = useState<{ firstName?: string; lastName?: string; email?: string }>({});

  function check() {
    const mail = email.trim().toLowerCase();
    const found = {
      firstName: firstName.trim() ? undefined : "Write their first name",
      lastName: lastName.trim() ? undefined : "Write their family name",
      email: !looksLikeEmail(mail)
        ? "Write an email such as name@example.com"
        : users.some((one) => one.id !== user.id && one.email.toLowerCase() === mail)
          ? "Someone else already uses this email"
          : undefined,
    };
    setProblems(found);
    if (Object.values(found).some(Boolean)) return false;
    if (firstName.trim() === user.firstName && lastName.trim() === user.lastName && mail === user.email) {
      onClose();
      return false;
    }
    return true;
  }

  return (
    <AskDialog
      title={`Edit ${nameOf(user)}`}
      description="If the email changes, they confirm the new one before they log in with it."
      action="Save"
      done="Saved."
      check={check}
      act={() =>
        editUser(user, { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim().toLowerCase() })
      }
      onClose={onClose}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput
          label="First name"
          value={firstName}
          onChange={(event) => {
            setFirstName(event.target.value);
            setProblems((now) => ({ ...now, firstName: undefined }));
          }}
          error={problems.firstName}
          autoComplete="off"
        />
        <TextInput
          label="Family name"
          value={lastName}
          onChange={(event) => {
            setLastName(event.target.value);
            setProblems((now) => ({ ...now, lastName: undefined }));
          }}
          error={problems.lastName}
          autoComplete="off"
        />
      </div>
      <TextInput
        label="Email"
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setProblems((now) => ({ ...now, email: undefined }));
        }}
        error={problems.email}
        autoComplete="off"
      />
    </AskDialog>
  );
}

function SuspendDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [reason, setReason] = useState("");
  return (
    <AskDialog
      title={`Suspend ${nameOf(user)}?`}
      description="They won’t be able to log in until the suspension is lifted. Their memories stay with the family."
      action="Suspend"
      danger
      done={`${nameOf(user)} is suspended.`}
      act={() => suspend(user, reason.trim())}
      onClose={onClose}
    >
      <TextArea
        label="Reason"
        optional
        rows={3}
        placeholder="e.g. Reported for unkind comments, twice"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
    </AskDialog>
  );
}

function FounderDialog({ user, family, onClose }: { user: User; family: Family; onClose: () => void }) {
  const { userOf } = useAdmin();
  const before = userOf(family.founder);
  return (
    <AskDialog
      title={`Make ${nameOf(user)} the Founder?`}
      description={`A family has one Founder, who looks after it: invites, removes people, and changes its name and cover.${
        before ? ` ${nameOf(before)} stays in ${family.name} as a member.` : ""
      } Both are told by email.`}
      action="Make Founder"
      done={`${nameOf(user)} is now the Founder of ${family.name}.`}
      act={() => makeFounder(user, family)}
      onClose={onClose}
    />
  );
}

function DeleteDialog({ user, founderOf, onClose }: { user: User; founderOf?: string; onClose: () => void }) {
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState<string>();
  const router = useRouter();

  const lines = [
    "The memories they shared stay with the family, under their name.",
    "Their private memories, drafts and sealed letters are deleted.",
    ...(founderOf ? [`They started ${founderOf}. The family space stays.`] : []),
    "This can’t be undone.",
  ];

  return (
    <AskDialog
      title={`Delete ${nameOf(user)}’s account?`}
      action="Delete account"
      danger
      done={`${nameOf(user)}’s account is deleted.`}
      check={() => {
        if (!sure) setProblem("Tick the box first.");
        return sure;
      }}
      act={() => {
        deleteUser(user);
        router.push(USERS);
      }}
      onClose={onClose}
    >
      <ul className="grid gap-3">
        {lines.map((line) => (
          <li key={line} className="flex items-start gap-3 text-ink">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-walnut" />
            {line}
          </li>
        ))}
      </ul>
      <Checkbox
        label="I understand"
        checked={sure}
        onChange={(event) => {
          setSure(event.target.checked);
          setProblem(undefined);
        }}
        error={problem}
      />
    </AskDialog>
  );
}
