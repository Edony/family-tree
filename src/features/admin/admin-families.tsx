"use client";

import { ChevronRight, Crown, Lock, LockOpen, PencilLine, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, Badge, SearchBox, Select, TextArea, TextInput } from "@/components/ui";
import { adminInvitations } from "@/data/mock-admin";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { plain } from "@/lib/plain";
import { BackLink } from "@/features/app-shell/back-link";
import { keepablePhoto } from "@/features/members/members-data";
import type { Picked } from "@/features/onboarding/onboarding-service";
import { PhotoPicker } from "@/features/onboarding/photo-picker";
import { ActionsMenu, type Action } from "./actions-menu";
import { ADMIN, AdminTitle, REQUESTS } from "./admin-shell";
import {
  daysAgoWords,
  deleteFamily,
  editFamily,
  lockFamily,
  makeFounder,
  nameOf,
  unlockFamily,
  useActivity,
  useAdmin,
  useDecisions,
  useReveals,
  type Family,
  type User,
  useReports,
} from "./admin-store";
import { FewFirst, Panel, TeamActions, UserActions, item } from "./admin-user";
import { USERS, UserStatusBadge } from "./admin-users";
import { AskDialog } from "./ask-dialog";
import { FilterButton } from "@/features/vault/filter-button";
import { ClearFilters, Pager, SortHeader, td, tr, usePages, useRowOpen, useSort } from "./sortable";

export const FAMILIES = `${ADMIN}/families`;

const size = (gb: number) => `${gb.toLocaleString("en-GB", { maximumFractionDigits: 1 })} GB`;
/** A cover chosen in this tab is kept as a picture in the page itself, which the image service can't resize. */
const local = (cover: string) => !cover.startsWith("/");

/** Locked: what the team should notice about a family at a glance, beside its name. */
function FamilyBadges({ family }: { family: Family }) {
  return (
    <>
      {family.lockedFor && (
        <Badge tone="danger" icon={<Lock aria-hidden="true" />}>
          Locked
        </Badge>
      )}
    </>
  );
}

const statuses = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "locked", label: "Locked" },
];

/** A person in a family: who they are, their status, and the menu. */
const person =
  "grid min-h-16 grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-3 gap-y-1 px-3 py-2 max-sm:[&>:nth-child(2)]:col-start-1 max-sm:[&>:nth-child(2)]:ml-14 max-sm:[&>:nth-child(2)]:justify-self-start max-sm:[&>:nth-child(3)]:col-start-2 max-sm:[&>:nth-child(3)]:row-span-2 max-sm:[&>:nth-child(3)]:row-start-1 sm:grid-cols-[minmax(0,1fr)_10rem_2.5rem] sm:[&>:nth-child(2)]:justify-self-end";

/** Every family space: who looks after it, how many are in it, and how much it keeps. Found by name or Founder. */
export function AdminFamilies() {
  const { users, families, userOf } = useAdmin();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const open = useRowOpen();
  const words = plain(query.trim());
  const membersOf = (family: Family) => users.filter((user) => user.family === family.id).length;
  const shown = families.filter(
    (family) =>
      (status === "all" || (status === "locked") === Boolean(family.lockedFor)) &&
      (!words || plain(`${family.name} ${nameOf(userOf(family.founder))}`).includes(words)),
  );
  const { sorted, sort, choose } = useSort(shown, {
    family: (family) => family.name.replace(/^The /, ""),
    founder: (family) => nameOf(userOf(family.founder)),
    members: membersOf,
    memories: (family) => family.memories,
    storage: (family) => family.storage,
    started: (family) => family.createdOn,
  });
  const { shown: onPage, pager } = usePages(sorted, 10, [query, status, sort?.key, sort?.ascending].join("|"));

  return (
    <>
      <AdminTitle>Families</AdminTitle>

      <div className="mt-8 flex flex-wrap items-center gap-2.5">
        <SearchBox label="Search by family or Founder" value={query} onChange={setQuery} className="flex-1 basis-72" />
        {status !== "all" && <ClearFilters onClear={() => setStatus("all")} />}
        <FilterButton label="Status" icon={Lock} options={statuses} value={status} onChange={setStatus} />
      </div>

      <div className="mt-5 relative overflow-x-auto rounded-xl bg-paper ring-1 ring-line">
        <table className="w-full min-w-[40rem]">
          <thead className="border-b border-line">
            <tr>
              <SortHeader column="family" sort={sort} onSort={choose}>
                Family
              </SortHeader>
              <SortHeader column="founder" sort={sort} onSort={choose}>
                Founder
              </SortHeader>
              <SortHeader column="members" sort={sort} onSort={choose}>
                Members
              </SortHeader>
              <SortHeader column="memories" sort={sort} onSort={choose}>
                Memories
              </SortHeader>
              <SortHeader column="storage" sort={sort} onSort={choose} className="max-lg:hidden">
                Storage
              </SortHeader>
              <SortHeader column="started" sort={sort} onSort={choose} className="max-xl:hidden">
                Started
              </SortHeader>
              <th scope="col" className="w-14">
                <span className="sr-only">What to do</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {onPage.map((family) => (
              <tr key={family.id} onClick={open(`${FAMILIES}/${family.id}`)} className={tr}>
                <td className={td}>
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Link
                      href={`${FAMILIES}/${family.id}`}
                      className="flex items-center gap-3 rounded-md font-medium whitespace-nowrap text-ink hover:text-forest"
                    >
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-md">
                        <Image
                          src={family.cover}
                          alt=""
                          fill
                          sizes="80px"
                          unoptimized={local(family.cover)}
                          className="object-cover"
                        />
                      </span>
                      {family.name}
                    </Link>
                    <FamilyBadges family={family} />
                  </span>
                </td>
                <td className={cn(td, "whitespace-nowrap text-ink-soft")}>{nameOf(userOf(family.founder))}</td>
                <td className={cn(td, "tabular-nums")}>{membersOf(family)}</td>
                <td className={cn(td, "tabular-nums")}>{family.memories}</td>
                <td className={cn(td, "whitespace-nowrap text-ink-soft tabular-nums max-lg:hidden")}>
                  {size(family.storage)}
                </td>
                <td className={cn(td, "whitespace-nowrap text-ink-soft lining-nums max-xl:hidden")}>
                  {formatShortDate(family.createdOn)}
                </td>
                <td className="py-2 pr-3">
                  <FamilyActions family={family} inRow />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <p className="px-4 py-10 text-center text-ink-soft">
            {words ? `No family matches “${query.trim()}”.` : "No family spaces here."}
          </p>
        )}
        <Pager {...pager} noun="families" />
      </div>
    </>
  );
}

type Asking = "edit" | "founder" | "lock" | "unlock" | "delete";

/** One family space and the people in it, and what the team can do about it. Its memories are counted, never shown. */
export function AdminFamily({ id }: { id: string }) {
  const { users: everyone, familyOf, userOf } = useAdmin();
  const family = familyOf(id);
  const users = everyone.filter((user) => user.family === id);
  const open = useRowOpen();

  if (!family) {
    return (
      <>
        <BackLink href={FAMILIES}>Families</BackLink>
        <h1 className="mt-4 text-4xl font-light text-forest">There is no such family</h1>
        <p className="mt-3 text-lg text-ink-soft">Its space may have been deleted.</p>
      </>
    );
  }

  const founder = userOf(family.founder);
  const inFamily = new Set(users.map((user) => user.id));
  const used = Math.min(100, Math.round((family.storage / family.limit) * 100));

  const facts = [
    { term: "Members with an account", detail: users.length },
    { term: "Profiles kept by the family", detail: family.profiles.length },
    { term: "Memories", detail: family.memories },
    {
      term: "Storage",
      detail: (
        <>
          {size(family.storage)}
          <span className="mt-1.5 flex items-center gap-3 font-sans text-sm text-ink-soft">
            <span
              role="meter"
              aria-label="Storage used"
              aria-valuenow={used}
              aria-valuemin={0}
              aria-valuemax={100}
              className="block h-1.5 flex-1 overflow-hidden rounded-full bg-linen"
            >
              <span
                className={cn("block h-full rounded-full", used >= 80 ? "bg-gold" : "bg-forest")}
                style={{ width: `${used}%` }}
              />
            </span>
            <span className="whitespace-nowrap">of {size(family.limit)}</span>
          </span>
        </>
      ),
    },
  ];

  return (
    <>
      <BackLink href={FAMILIES}>Families</BackLink>

      <header className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
        <span className="relative h-24 w-40 shrink-0 overflow-hidden rounded-xl ring-1 ring-gold/40">
          <Image
            src={family.cover}
            alt=""
            fill
            sizes="320px"
            unoptimized={local(family.cover)}
            className="object-cover"
          />
        </span>
        <div className="grid min-w-0 flex-1 basis-72 gap-1">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-light text-forest">{family.name}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
            <span>
              Founder{" "}
              <Link
                href={`${USERS}/${family.founder}`}
                className="text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
              >
                {nameOf(founder)}
              </Link>
              {" · "}started <span className="lining-nums">{formatShortDate(family.createdOn)}</span>
            </span>
            <FamilyBadges family={family} />
          </p>
        </div>
        <FamilyActions family={family} />
      </header>

      {family.lockedFor && (
        <p className="mt-6 rounded-lg bg-danger-soft px-5 py-4 text-ink">
          <span className="font-semibold">Locked.</span> Nobody in the family can open it until it is unlocked. Nothing
          in it is deleted. Reason: {family.lockedFor}
        </p>
      )}

      <dl className="mt-8 grid gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ term, detail }) => (
          <div key={term} className="bg-paper px-5 py-4">
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd className="mt-0.5 font-display text-3xl text-ink lining-nums">{detail}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <OpenRequests inFamily={inFamily} />
        <Invitations family={family} />
      </div>

      <section aria-labelledby="people" className="mt-10">
        <h2 id="people" className="text-2xl text-ink">
          People
        </h2>
        {/* The badges in one column and the menus in another, so every row lines up. */}
        <ul className="mt-4 grid gap-0.5 rounded-xl bg-paper p-1.5 ring-1 ring-line">
          {users.map((user) => (
            <li key={user.id} onClick={open(`${USERS}/${user.id}`)} className={cn(person, tr, "rounded-lg")}>
              <Link href={`${USERS}/${user.id}`} className="flex min-w-0 items-center gap-4 rounded-lg">
                <Avatar name={nameOf(user)} photo={user.photo} size="sm" decorative />
                <span className="grid min-w-0 leading-tight">
                  <span className="truncate text-ink">
                    {nameOf(user)}
                    {user.id === family.founder && <span className="text-ink-soft"> · Founder</span>}
                  </span>
                  <span className="truncate text-sm text-ink-soft">{user.email}</span>
                </span>
              </Link>
              <UserStatusBadge status={user.status} />
              <UserActions user={user} inRow />
            </li>
          ))}
          {family.profiles.map((profile) => (
            <li key={profile.name} className={person}>
              <span className="flex min-w-0 items-center gap-4">
                <Avatar name={profile.name} size="sm" decorative />
                <span className="truncate text-ink">{profile.name}</span>
              </span>
              {profile.remembered ? <Badge tone="gold">In loving memory</Badge> : <Badge>Profile</Badge>}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-soft">
          The admin area shows how many memories there are, never what is in them.
        </p>
      </section>

      <History family={family} inFamily={inFamily} />
    </>
  );
}

/** What waits for an answer about someone in the family: a Reveal After Passing, or a report on what they shared. */
function OpenRequests({ inFamily }: { inFamily: Set<string> }) {
  const { userOf, rules } = useAdmin();
  const { reports } = useDecisions();
  const reported = useReports();
  const open = [
    ...useReveals()
      .filter((request) => inFamily.has(request.member) && (request.status === "waiting" || request.status === "ready"))
      .map((request) => ({
        id: request.id,
        who: request.member,
        what: "Reveal After Passing",
        daysAgo: request.daysAgo,
        badge:
          request.status === "ready" ? (
            <Badge tone="gold">Ready to confirm</Badge>
          ) : (
            <Badge className="lining-nums">{`Day ${Math.min(request.daysAgo + 1, rules.waitingDays)} of ${rules.waitingDays}`}</Badge>
          ),
      })),
    ...reported
      .filter((report) => inFamily.has(report.author) && !reports[report.id])
      .map((report) => ({
        id: report.id,
        who: report.author,
        what: `Reported ${report.kind}`,
        daysAgo: report.daysAgo,
        badge: null,
      })),
  ];

  return (
    <Panel title="Requests" count={open.length}>
      <FewFirst
        rows={open.map((request) => (
          <li key={request.id}>
            <Link href={`${REQUESTS}/${request.id}`} className={cn(item, "no-picture")}>
              <span className="grid min-w-0 flex-1 leading-snug">
                <span className="truncate text-ink">{nameOf(userOf(request.who))}</span>
                <span className="text-sm text-ink-soft">
                  {request.what} · {daysAgoWords(request.daysAgo).toLowerCase()}
                </span>
              </span>
              {request.badge}
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
            </Link>
          </li>
        ))}
        none="No requests."
      />
    </Panel>
  );
}

/** Invitations the family sent that nobody has answered yet, newest first: who for, who sent them, and when. */
function Invitations({ family }: { family: Family }) {
  const { userOf } = useAdmin();
  const waiting = adminInvitations
    .filter((invitation) => invitation.family === family.id)
    .sort((a, b) => a.daysAgo - b.daysAgo);
  return (
    <Panel title="Invitations waiting" count={waiting.length}>
      <FewFirst
        rows={waiting.map((invitation) => (
          <li key={invitation.id} className="flex min-h-14 items-center gap-3 px-2 py-2">
            <span className="grid min-w-0 flex-1 leading-snug">
              <span className="truncate text-ink">{invitation.name}</span>
              <span className="text-sm text-ink-soft">
                From {userOf(invitation.by)?.firstName} · {daysAgoWords(invitation.daysAgo).toLowerCase()}
              </span>
            </span>
            {invitation.expired && <Badge tone="gold">Expired</Badge>}
          </li>
        ))}
        none="None waiting."
      />
    </Panel>
  );
}

/** What the team has done with this family and the people in it, newest first. */
function History({ family, inFamily }: { family: Family; inFamily: Set<string> }) {
  const entries = useActivity().filter(
    (entry) => entry.href === `${FAMILIES}/${family.id}` || (entry.about !== undefined && inFamily.has(entry.about)),
  );
  return <TeamActions entries={entries} />;
}

/**
 * What the team can do with a family space, and the question each one asks first: all of it under the three dots,
 * on its page and in a row of the Families table.
 */
export function FamilyActions({ family, inRow = false }: { family: Family; inRow?: boolean }) {
  const { users: everyone } = useAdmin();
  const users = everyone.filter((user) => user.family === family.id);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [round, setRound] = useState(0);
  const ask = (what: Asking) => {
    setRound((now) => now + 1);
    setAsking(what);
  };
  const close = () => setAsking(null);

  const actions: Action[] = [
    { label: "Edit", Icon: PencilLine, onSelect: () => ask("edit") },
    family.lockedFor
      ? { label: "Unlock", Icon: LockOpen, onSelect: () => ask("unlock") }
      : { label: "Lock", Icon: Lock, onSelect: () => ask("lock") },
    {
      label: "Change Founder",
      Icon: Crown,
      onSelect: () => ask("founder"),
      blocked: users.length < 2 ? "Nobody else in the family has an account" : undefined,
    },
    { label: "Delete family space", Icon: Trash2, onSelect: () => ask("delete"), danger: true },
  ];

  return (
    <>
      <ActionsMenu inRow={inRow} label={`What to do with ${family.name}`} actions={actions} />

      {asking === "edit" && <EditFamilyDialog key={round} family={family} onClose={close} />}
      {asking === "founder" && <FounderDialog key={round} family={family} users={users} onClose={close} />}
      {asking === "lock" && <LockDialog key={round} family={family} onClose={close} />}
      {asking === "unlock" && (
        <AskDialog
          key={round}
          title={`Unlock ${family.name}?`}
          description="Everyone in the family can open it again. The Founder is told by email."
          action="Unlock"
          done={`${family.name} is open again.`}
          act={() => unlockFamily(family)}
          onClose={close}
        />
      )}
      {asking === "delete" && <DeleteFamilyDialog key={round} family={family} people={users.length} onClose={close} />}
    </>
  );
}

function EditFamilyDialog({ family, onClose }: { family: Family; onClose: () => void }) {
  const [name, setName] = useState(family.name);
  const [cover, setCover] = useState<Picked | null>(null);
  const [problem, setProblem] = useState<string>();
  const [kept, setKept] = useState(family.cover);

  return (
    <AskDialog
      title={`Edit ${family.name}`}
      description="The family sees the new name and cover at the top of every page. The Founder is told by email."
      action="Save"
      done="Saved."
      check={() => {
        if (!name.trim()) {
          setProblem("Write the family’s name");
          return false;
        }
        if (name.trim() === family.name && kept === family.cover) {
          onClose();
          return false;
        }
        return true;
      }}
      act={() => editFamily(family, { name: name.trim(), cover: kept })}
      onClose={onClose}
    >
      <TextInput
        label="Family name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setProblem(undefined);
        }}
        error={problem}
        autoComplete="off"
      />
      <div className="grid gap-2">
        <span className="font-medium text-ink">Cover photo</span>
        <PhotoPicker
          label="Choose a cover photo"
          photo={cover ?? { url: family.cover, name: "The family’s cover" }}
          onPick={async (picked) => {
            setCover(picked);
            setKept(await keepablePhoto(picked.url, 1200));
          }}
          shape="wide"
        />
      </div>
    </AskDialog>
  );
}

function FounderDialog({ family, users, onClose }: { family: Family; users: User[]; onClose: () => void }) {
  const { userOf } = useAdmin();
  const [chosen, setChosen] = useState("");
  const [problem, setProblem] = useState<string>();
  const before = userOf(family.founder);
  const options = users
    .filter((user) => user.id !== family.founder && user.status === "active")
    .map((user) => ({ value: user.id, label: nameOf(user) }));
  const next = users.find((user) => user.id === chosen);

  return (
    <AskDialog
      title="Change Founder"
      description={`The Founder looks after the family: invites, removes people, and changes its name and cover. ${nameOf(before)} stays in ${family.name} as a member. Both are told by email.`}
      action="Make Founder"
      done={next ? `${nameOf(next)} is now the Founder of ${family.name}.` : "Done."}
      check={() => {
        if (!next) setProblem("Choose who looks after the family");
        return Boolean(next);
      }}
      act={() => next && makeFounder(next, family)}
      onClose={onClose}
    >
      <Select
        label="New Founder"
        options={options}
        value={chosen}
        onChange={(value) => {
          setChosen(value);
          setProblem(undefined);
        }}
        error={problem}
        placeholder="Choose someone"
      />
    </AskDialog>
  );
}

function LockDialog({ family, onClose }: { family: Family; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<string>();
  return (
    <AskDialog
      title={`Lock ${family.name}?`}
      description="Nobody in the family can open it until it is unlocked. Nothing in it is deleted. The Founder is told why."
      action="Lock"
      danger
      done={`${family.name} is locked.`}
      check={() => {
        if (!reason.trim()) setProblem("Say why, so we can tell the Founder");
        return Boolean(reason.trim());
      }}
      act={() => lockFamily(family, reason.trim())}
      onClose={onClose}
    >
      <TextArea
        label="Reason"
        rows={3}
        placeholder="e.g. Several reports of unkind comments, while we look into them"
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          setProblem(undefined);
        }}
        error={problem}
      />
    </AskDialog>
  );
}

function DeleteFamilyDialog({ family, people, onClose }: { family: Family; people: number; onClose: () => void }) {
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState<string>();
  const router = useRouter();

  const lines = [
    `Every memory, letter, photo and video in it is deleted: ${family.memories} memories, ${size(family.storage)}.`,
    `The ${people} ${people === 1 ? "person" : "people"} in it keep their accounts, without a family.`,
    "This can’t be undone.",
  ];

  return (
    <AskDialog
      title={`Delete the family space of ${family.name}?`}
      action="Delete family space"
      danger
      done={`The family space of ${family.name} is deleted.`}
      check={() => {
        const same = typed.trim() === family.name;
        if (!same) setProblem(`Type ${family.name} exactly as it is written`);
        return same;
      }}
      act={() => {
        deleteFamily(family);
        router.push(FAMILIES);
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
      <TextInput
        label={`To be sure, type ${family.name}`}
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value);
          setProblem(undefined);
        }}
        error={problem}
        autoComplete="off"
      />
    </AskDialog>
  );
}
